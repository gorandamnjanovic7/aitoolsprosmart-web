import { useEffect, useLayoutEffect, useState } from 'react'
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../../firebase'
import { httpsLink, messageFor, roomsPath, secretPath } from './rooms'

const rows = snap => snap.docs.map(item => ({ ...item.data(), id: item.id }))
const sortTime = item => item.createdAt?.toMillis() || Date.now()

export function useStudioRooms(uid) {
  const [result, setResult] = useState(null)
  useEffect(() => {
    if (!uid) return
    const owned = query(collection(db, roomsPath), where('ownerUid', '==', uid))
    const timeout = setTimeout(() => {
      setResult({ uid, rooms: [], offline: true })
    }, 12000)
    const stop = onSnapshot(owned, { includeMetadataChanges: true }, snap => {
      if (snap.metadata.fromCache && snap.empty) return
      clearTimeout(timeout)
      const rooms = rows(snap).filter(r => r.stage !== 'archived').sort((a, b) => sortTime(b) - sortTime(a))
      setResult({ uid, rooms, error: '', offline: snap.metadata.fromCache })
    }, error => {
      clearTimeout(timeout)
      setResult({ uid, rooms: [], error: messageFor(error) })
    })
    return () => { clearTimeout(timeout); stop() }
  }, [uid])
  return uid && result?.uid === uid ? result : { rooms: [], loading: !!uid }
}

export function useClientRoom(store, id) {
  const [result, setResult] = useState({})
  useEffect(() => {
    if (!store) return
    return onSnapshot(doc(store, roomsPath, id), { includeMetadataChanges: true }, snap => {
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return
      const room = snap.data()
      if (room?.stage === 'live') setResult({ room: { ...room, id } })
      else setResult({ error: 'This room is no longer available.' })
    }, () => setResult({ error: 'Access ended. Reopen your link and enter the current PIN.' }))
  }, [store, id])
  return result
}

export function useProofs(store, room, client) {
  const [assets, setAssets] = useState([])
  const [comments, setComments] = useState([])
  const [master, setMaster] = useState('')
  const [error, setError] = useState('')
  const { id, invoiceStatus } = room

  useEffect(() => {
    const ref = doc(store, roomsPath, id)
    const fail = e => setError(messageFor(e))
    let urls = []
    const release = () => { urls.forEach(url => URL.revokeObjectURL(url)); urls = [] }
    const stopAssets = onSnapshot(collection(ref, 'assets'), snapshot => {
      release()
      const proofs = rows(snapshot).sort((a, b) => a.slot - b.slot).map(asset => {
        let url = httpsLink(asset.url)
        if (asset.image) {
          url = URL.createObjectURL(new Blob([asset.image.toUint8Array()], { type: 'image/webp' }))
          urls.push(url)
        }
        return { id: asset.id, name: asset.name, url }
      })
      setAssets(proofs)
    }, fail)
    const stopComments = onSnapshot(collection(ref, 'comments'), snapshot => {
      setComments(rows(snapshot).sort((a, b) => sortTime(a) - sortTime(b)))
    }, fail)
    return () => { stopAssets(); stopComments(); release() }
  }, [store, id])

  useEffect(() => {
    if (!client || invoiceStatus !== 'PAID') return
    return onSnapshot(doc(store, secretPath, id), { includeMetadataChanges: true }, snap => {
      if (!snap.metadata.fromCache) setMaster(httpsLink(snap.data()?.masterUrl))
    }, () => { setMaster(''); setError('Delivery unavailable. Contact the studio for help.') })
  }, [store, id, client, invoiceStatus])

  return { assets, comments, master: invoiceStatus === 'PAID' ? master : '', error }
}

// Cover the viewport, including dialogs, and release every listener on exit or payment.
export function useShield(enabled) {
  useLayoutEffect(() => {
    if (!enabled) return
    const stop = event => {
      if (event.type === 'keydown') {
        const key = event.key.toLowerCase()
        if (key !== 'f12' && !((event.ctrlKey || event.metaKey) &&
          (['s', 'p', 'u'].includes(key) || (event.shiftKey && ['i', 'j'].includes(key))))) return
      }
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    const events = ['contextmenu', 'dragstart', 'keydown']
    events.forEach(type => window.addEventListener(type, stop, true))
    return () => events.forEach(type => window.removeEventListener(type, stop, true))
  }, [enabled])
}
