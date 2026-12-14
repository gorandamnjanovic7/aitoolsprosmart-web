import React, { useEffect, useRef } from 'react'
import { mountConfigurator } from './viewer.js'
import catalog from './catalog.js'
import './viewer.css'

export default function ProductConfigurator({
  product = catalog.product,
  initialVariant = catalog.activeIndex,
  onVariantChange,
}) {
  const root = useRef(null)
  const callback = useRef(onVariantChange)
  useEffect(() => {
    callback.current = onVariantChange
  }, [onVariantChange])
  useEffect(() => mountConfigurator(root.current, {
    product,
    variants: catalog.variants,
    activeIndex: initialVariant,
    onChange: (index, name) => callback.current?.(index, name),
  }), [product, initialVariant])
  return (
    <div className="v10-3d-studio-app v10-shop-container">
      <div className="v10-shop" ref={root} />
    </div>
  )
}
