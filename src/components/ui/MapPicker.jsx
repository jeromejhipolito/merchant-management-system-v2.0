'use client'

import { useState, useCallback, useRef } from 'react'
import { GoogleMap, useJsApiLoader, Marker, Autocomplete } from '@react-google-maps/api'

const DEFAULT_CENTER = { lat: 12.8797, lng: 121.7740 }
const LIBRARIES = ['places']

const containerStyle = {
  width: '100%',
  height: '100%'
}

function PlaceholderMap () {
  return (
    <div className='w-full h-full bg-neutral-100 flex items-center justify-center rounded-lg border border-neutral-200 relative'>
      <div className='text-center'>
        <svg width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='1.5' className='mx-auto mb-2'>
          <path d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z' />
          <circle cx='12' cy='10' r='3' />
        </svg>
        <div className='text-[12px] text-neutral-500 font-semibold'>Map Loading...</div>
        <div className='text-[11px] text-neutral-400'>Set NEXT_PUBLIC_GOOGLE_MAPS_KEY</div>
      </div>
    </div>
  )
}

export default function MapPicker ({
  onLocationSelect,
  initialPosition,
  disabled = false,
  mode = 'edit'
}) {
  const [position, setPosition] = useState(initialPosition || DEFAULT_CENTER)
  const [address, setAddress] = useState('')
  const autocompleteRef = useRef(null)

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey || '',
    libraries: LIBRARIES
  })

  const handleMapClick = useCallback((e) => {
    if (mode !== 'edit' || disabled) return
    const lat = e.latLng.lat()
    const lng = e.latLng.lng()
    setPosition({ lat, lng })
    onLocationSelect?.({ lat, lng, address })
  }, [mode, disabled, address, onLocationSelect])

  const handleMarkerDragEnd = useCallback((e) => {
    if (mode !== 'edit' || disabled) return
    const lat = e.latLng.lat()
    const lng = e.latLng.lng()
    setPosition({ lat, lng })
    onLocationSelect?.({ lat, lng, address })
  }, [mode, disabled, address, onLocationSelect])

  const handlePlaceChanged = useCallback(() => {
    const place = autocompleteRef.current?.getPlace()
    if (!place?.geometry?.location) return
    const lat = place.geometry.location.lat()
    const lng = place.geometry.location.lng()
    const name = place.formatted_address || place.name || ''
    setPosition({ lat, lng })
    setAddress(name)
    onLocationSelect?.({ lat, lng, address: name })
  }, [onLocationSelect])

  if (!apiKey || loadError) {
    return (
      <div className='w-full rounded-xl overflow-hidden border border-neutral-200' style={{ height: 280 }}>
        <PlaceholderMap />
      </div>
    )
  }

  return (
    <div className='w-full flex flex-col gap-2'>
      {mode === 'edit' && !disabled && isLoaded && (
        <Autocomplete
          onLoad={(ac) => { autocompleteRef.current = ac }}
          onPlaceChanged={handlePlaceChanged}
          options={{ componentRestrictions: { country: 'ph' } }}
        >
          <div className='relative'>
            <svg
              width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='2'
              className='absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none'
            >
              <circle cx='11' cy='11' r='8' />
              <line x1='21' y1='21' x2='16.65' y2='16.65' />
            </svg>
            <input
              type='text'
              placeholder='Search for a place...'
              aria-label='Search map location'
              className='w-full pl-9 pr-3 py-2.5 text-[13px] border border-neutral-200 rounded-lg bg-white text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-colors'
            />
          </div>
        </Autocomplete>
      )}
      {mode === 'edit' && !disabled && (
        <div className='text-[12px] text-neutral-500 flex items-center gap-1.5'>
          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
            <circle cx='12' cy='12' r='10' />
            <line x1='12' y1='8' x2='12' y2='12' />
            <line x1='12' y1='16' x2='12.01' y2='16' />
          </svg>
          Click on the map or drag the pin to set location
        </div>
      )}
      <div className='w-full rounded-xl overflow-hidden border border-neutral-200' style={{ height: 280 }}>
        {isLoaded ? (
          <GoogleMap
            mapContainerStyle={containerStyle}
            center={position}
            zoom={13}
            onClick={handleMapClick}
            options={{
              disableDefaultUI: false,
              clickableIcons: false,
              styles: [
                { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] }
              ]
            }}
          >
            <Marker
              position={position}
              draggable={mode === 'edit' && !disabled}
              onDragEnd={handleMarkerDragEnd}
            />
          </GoogleMap>
        ) : (
          <PlaceholderMap />
        )}
      </div>
      {position && (
        <div className='flex items-center gap-2 text-[11px] text-neutral-500 bg-neutral-50 rounded-lg px-3 py-2'>
          <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
            <path d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z' />
            <circle cx='12' cy='10' r='3' />
          </svg>
          <span className='font-mono'>
            {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
          </span>
        </div>
      )}
    </div>
  )
}
