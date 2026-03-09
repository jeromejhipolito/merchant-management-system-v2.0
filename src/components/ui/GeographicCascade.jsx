'use client'

import { useState, useEffect, useCallback } from 'react'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

function CascadeSelect ({ label, options = [], value, onChange, disabled, placeholder }) {
  const items = Array.isArray(options) ? options : []
  return (
    <div className='flex-1 min-w-0'>
      <label className='block text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-600 mb-1.5'>
        {label}
      </label>
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className='w-full h-[38px] px-3 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 disabled:bg-neutral-50 disabled:text-neutral-400 cursor-pointer appearance-none'
      >
        <option value=''>{placeholder || `Select ${label}`}</option>
        {items.map((opt) => (
          <option key={opt.id} value={opt.id}>{opt.name}</option>
        ))}
      </select>
    </div>
  )
}

export default function GeographicCascade ({ value, onChange, disabled }) {
  const [countries, setCountries] = useState([])
  const [provinces, setProvinces] = useState([])
  const [cities, setCities] = useState([])
  const [loading, setLoading] = useState(false)

  const selectedCountry = value?.country_id || ''
  const selectedProvince = value?.province_id || ''
  const selectedCity = value?.city_id || ''

  function extractArray (res) {
    const d = res.data
    if (Array.isArray(d)) return d
    if (d && Array.isArray(d.data)) return d.data
    return []
  }

  useEffect(() => {
    api.get(ENDPOINTS.address.countries)
      .then((res) => setCountries(extractArray(res)))
      .catch(() => setCountries([]))
  }, [])

  useEffect(() => {
    if (!selectedCountry) {
      setProvinces([])
      setCities([])
      return
    }
    setLoading(true)
    api.get(ENDPOINTS.address.provinces, { params: { country_id: selectedCountry } })
      .then((res) => setProvinces(extractArray(res)))
      .catch(() => setProvinces([]))
      .finally(() => setLoading(false))
  }, [selectedCountry])

  useEffect(() => {
    if (!selectedProvince) {
      setCities([])
      return
    }
    setLoading(true)
    api.get(ENDPOINTS.address.cities, { params: { province_id: selectedProvince } })
      .then((res) => setCities(extractArray(res)))
      .catch(() => setCities([]))
      .finally(() => setLoading(false))
  }, [selectedProvince])

  const handleCountryChange = useCallback((id) => {
    onChange?.({ country_id: id, province_id: '', city_id: '' })
  }, [onChange])

  const handleProvinceChange = useCallback((id) => {
    onChange?.({ ...value, province_id: id, city_id: '' })
  }, [onChange, value])

  const handleCityChange = useCallback((id) => {
    onChange?.({ ...value, city_id: id })
  }, [onChange, value])

  return (
    <div className='flex gap-3 max-sm:flex-col'>
      <CascadeSelect
        label='Country / Region'
        options={countries}
        value={selectedCountry}
        onChange={handleCountryChange}
        disabled={disabled}
        placeholder='Select Region'
      />
      <CascadeSelect
        label='Province'
        options={provinces}
        value={selectedProvince}
        onChange={handleProvinceChange}
        disabled={disabled || !selectedCountry || loading}
        placeholder={loading ? 'Loading...' : 'Select Province'}
      />
      <CascadeSelect
        label='City / Municipality'
        options={cities}
        value={selectedCity}
        onChange={handleCityChange}
        disabled={disabled || !selectedProvince || loading}
        placeholder={loading ? 'Loading...' : 'Select City'}
      />
    </div>
  )
}
