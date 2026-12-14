import { getApp, getApps, initializeApp } from 'firebase/app'
import { initializeAuth, inMemoryPersistence, signInAnonymously } from 'firebase/auth'
import {
  Bytes, addDoc, collection, deleteDoc, doc, getDocFromServer, getFirestore,
  runTransaction, serverTimestamp, setDoc, updateDoc,
} from 'firebase/firestore'
import { auth, db } from '../../firebase'

export const roomsPath = 'v10_vault_rooms'
export const secretPath = 'v10_vault_room_secrets'
export const gold = '#e3bd7b'
export const linkFor = id => window.location.origin + '/apps/client-vault?room=' + encodeURIComponent(id)
export const money = room => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: room.currency,
}).format(room.amount)

export function httpsLink(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
  } catch { return '' }
}

export function messageFor(error) {
  if (error.code === 'permission-denied') return 'Firebase denied room access. Ask the site administrator to check your permissions, publish the Vault Firestore rules and enable Anonymous Authentication for client links.'
  if (error.code === 'unavailable') return 'Cannot reach the vault. Check your connection and try again.'
  if (error.code === 'auth/operation-not-allowed' || error.code === 'auth/admin-restricted-operation')
    return 'Client access is not enabled. Ask the studio to enable Firebase Anonymous Authentication.'
  if (error.code === 'auth/popup-closed-by-user') return 'Sign-in was cancelled.'
  if (error.code === 'auth/popup-blocked') return 'Allow the Google sign-in window and try again.'
  return error.message || 'Something went wrong. Please try again.'
}

async function pinProof(roomId, pin) {
  if (!/^\d{4,8}$/.test(pin)) throw new Error('Enter your 4–8 digit PIN.')
  const bytes = new TextEncoder().encode(roomId + ':' + pin)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('')
}

// A client never becomes a user in the platform's primary Auth instance.
let visitorAuth
function visitor() {
  if (!visitorAuth) {
    const name = 'v10-proofing-client'
    const app = getApps().some(a => a.name === name) ? getApp(name) : initializeApp(auth.app.options, name)
    visitorAuth = initializeAuth(app, { persistence: inMemoryPersistence })
  }
  return visitorAuth
}

export async function enterRoom(id, pin) {
  const proof = await pinProof(id, pin)
  const clientAuth = visitor()
  const user = clientAuth.currentUser || (await signInAnonymously(clientAuth)).user
  const store = getFirestore(clientAuth.app)
  const session = doc(store, roomsPath, id, 'sessions', user.uid)
  try {
    // Rules compare this proof to the owner-only document. Never download a PIN or an expected hash.
    await setDoc(session, { proof, openedAt: serverTimestamp() })
    const room = await getDocFromServer(doc(store, roomsPath, id))
    if (!room.exists() || room.data().stage !== 'live') throw new Error('This room is unavailable.')
    return { store, session }
  } catch (error) {
    if (error.code === 'permission-denied') throw new Error('Incorrect PIN or access has been revoked.')
    throw error
  }
}

const trialRef = uid => doc(db, 'v10_vault_licenses', uid, 'usage', 'trial')
const accessRef = ref => doc(ref, 'private', 'access')
const secretRef = id => doc(db, secretPath, id)
const evidence = entitlement => ({
  source: entitlement.source, orderId: entitlement.orderId || '',
})
const gateData = room => ({ agencyName: room.agencyName, brandAccent: room.brandAccent })

export async function getMaster(id) {
  const snap = await getDocFromServer(secretRef(id))
  return snap.exists() ? httpsLink(snap.data().masterUrl) : ''
}

async function encodeAsset(asset, slot) {
  const name = asset.name.slice(0, 120)
  if (asset.blob) {
    if (asset.blob.type !== 'image/webp' || asset.blob.size > 650000) throw new Error('Invalid WebP proof.')
    return { slot, name, image: Bytes.fromUint8Array(new Uint8Array(await asset.blob.arrayBuffer())) }
  }
  const url = httpsLink(asset.url)
  if (!url) throw new Error('Use an HTTPS link for the proof.')
  return { slot, name, url }
}

export async function saveRoom(values, original, entitlement) {
  const uid = auth.currentUser?.uid
  if (!uid || (original && original.ownerUid !== uid)) throw new Error('Sign in as the room owner.')
  const { pro } = entitlement
  const { agencyName, clientName, projectTitle, amount, currency, paymentUrl, instructions, assets, pin, masterUrl } = values
  if (!assets.length || assets.length > (pro ? 25 : 3)) throw new Error('Check the image limit for your plan.')
  if (original?.pro && !pro) throw new Error('Verify Pro access before editing this room.')
  if (original?.invoiceStatus === 'PAID' && !masterUrl) throw new Error('Keep a master URL for this paid room.')
  if (masterUrl && !httpsLink(masterUrl)) throw new Error('Use an HTTPS master URL.')
  const ref = original ? doc(db, roomsPath, original.id) : doc(collection(db, roomsPath))
  const hash = pin ? await pinProof(ref.id, pin) : null
  if (!original && !hash) throw new Error('Set a PIN before creating the room.')
  const fields = {
    agencyName, clientName, projectTitle, amount, currency, paymentUrl, instructions,
    brandAccent: pro ? values.brandAccent || gold : gold, pro,
  }
  const oldCount = original?.assetCount || 0
  const additions = assets.filter(a => !a.id)
  if (oldCount + additions.length !== assets.length) throw new Error('Reopen the room to load all proofs.')
  const payloads = await Promise.all(additions.map((a, i) => encodeAsset(a, oldCount + i + 1)))

  // Six proofs per commit keeps even a 25-image room below the request size limit.
  // Drafts have no public gate until the last batch. Live edits keep the gate
  // open, but approval and payment must wait for the final revision.
  let revision = original?.revision || 0
  for (let i = 0; i === 0 || i < payloads.length; i += 6) {
    const chunk = payloads.slice(i, i + 6)
    const final = i + chunk.length === payloads.length
    const creating = !original && i === 0
    try {
      await runTransaction(db, async tx => {
        const current = creating ? null : (await tx.get(ref)).data()
        if (!creating && (!current || current.revision !== revision || current.stage === 'archived'))
          throw new Error('Room changed. Reopen settings to review the latest version.')
        if (current?.approval && (chunk.length || current.clientName !== clientName || current.projectTitle !== projectTitle))
          throw new Error('Approved designs are locked.')
        if (creating && !pro) {
          const slot = await tx.get(trialRef(uid))
          if (slot.exists()) throw new Error('Your free live room is already in use. Archive it or upgrade to Pro.')
          tx.set(trialRef(uid), { roomId: ref.id })
        }
        if (i === 0) {
          const access = evidence(entitlement)
          if (hash) access.pinHash = hash
          tx.set(accessRef(ref), access, { merge: true })
          tx.set(secretRef(ref.id), { masterUrl: masterUrl || '' })
        }
        const next = {
          ...fields, assetCount: oldCount + i + chunk.length, revision: revision + 1, uploading: !final,
          stage: final || current?.stage === 'live' ? 'live' : 'draft', updatedAt: serverTimestamp(),
        }
        if (creating) {
          tx.set(ref, { ...next, ownerUid: uid, invoiceStatus: 'UNPAID', approval: null, createdAt: serverTimestamp() })
        } else {
          tx.update(ref, next)
        }
        for (const asset of chunk) tx.set(doc(ref, 'assets', String(asset.slot)), asset)
        if (next.stage === 'live') tx.set(doc(ref, 'public', 'gate'), gateData(next))
      })
    } catch (error) {
      if (i) throw new Error('Upload interrupted. Saved proofs remain in My Client Rooms. Reopen the room to add the rest.')
      throw error
    }
    revision++
  }
  return ref.id
}

export async function markPaid(room) {
  if (!await getMaster(room.id)) throw new Error('Add the master ZIP URL in Room settings first.')
  const ref = doc(db, roomsPath, room.id)
  await runTransaction(db, async tx => {
    const current = (await tx.get(ref)).data()
    if (current?.ownerUid !== auth.currentUser?.uid || current.stage !== 'live' || current.uploading || current.revision !== room.revision)
      throw new Error('The room changed. Please review the invoice again.')
    tx.update(ref, { invoiceStatus: 'PAID', revision: current.revision + 1, updatedAt: serverTimestamp() })
  })
}

export async function archiveRoom(room) {
  const ref = doc(db, roomsPath, room.id)
  await runTransaction(db, async tx => {
    const current = (await tx.get(ref)).data()
    if (current?.ownerUid !== auth.currentUser?.uid || current.revision !== room.revision)
      throw new Error('The room changed. Please review it again.')
    const slot = trialRef(current.ownerUid)
    if ((await tx.get(slot)).data()?.roomId === room.id) tx.delete(slot)
    if (current.stage === 'live') tx.delete(doc(ref, 'public', 'gate'))
    tx.update(ref, { stage: 'archived', revision: current.revision + 1, updatedAt: serverTimestamp() })
  })
}

export function postPin(store, id, owner, pin) {
  return addDoc(collection(store, roomsPath, id, 'comments'), {
    assetId: pin.assetId, x: pin.x, y: pin.y, text: pin.text.trim(),
    role: owner ? 'studio' : 'client', createdAt: serverTimestamp(), reply: '', resolved: false,
  })
}

export function answerPin(id, pinId, changes) {
  return updateDoc(doc(db, roomsPath, id, 'comments', pinId), changes)
}

export function approve(store, room, name) {
  if (room.uploading) throw new Error('Wait for the studio to finish uploading proofs.')
  return updateDoc(doc(store, roomsPath, room.id), {
    approval: { name: name.trim(), signedAt: serverTimestamp(), revision: room.revision },
    updatedAt: serverTimestamp(),
  })
}

export const endVisit = session => deleteDoc(session)

export async function promoteRoom(id, entitlement) {
  const ref = doc(db, roomsPath, id)
  await runTransaction(db, async tx => {
    const room = (await tx.get(ref)).data()
    if (room?.ownerUid !== auth.currentUser?.uid || room.pro || !entitlement.pro) return
    tx.set(accessRef(ref), evidence(entitlement), { merge: true })
    tx.update(ref, { pro: true, revision: room.revision + 1, updatedAt: serverTimestamp() })
  })
}
