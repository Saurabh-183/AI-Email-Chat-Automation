'use client'

import { useEffect } from 'react'

import { toast } from 'react-toastify'

export default function MissingToken() {
  useEffect(() => {
    toast.error('Missing token. Please log in again.')
  }, [])

  return (
    <div>
      Missing token. Please log in again.
      <button
        onClick={() => {
          toast.success('done')
        }}
      >
        click
      </button>
    </div>
  )
}
