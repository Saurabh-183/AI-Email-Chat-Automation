'use client'
import { useState } from 'react'

import { useDropzone } from 'react-dropzone'
import { toast } from 'react-toastify'
import { Box, Button, Typography, IconButton, List, ListItem, Avatar, CircularProgress } from '@mui/material'

// -----------------------------------------------------------
// 🔹 PDF Uploader Component
export default function PdfUploader() {
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5 MB
    accept: { 'application/pdf': ['.pdf'] },
    onDrop: acceptedFiles => setFiles(acceptedFiles),
    onDropRejected: () => toast.error('Only one PDF file allowed, max 5 MB.', { autoClose: 2500 })
  })

  // 🔹 Dummy Upload API Call
  const handleUpload = async () => {
    if (!files.length) return

    try {
      setUploading(true)
      await new Promise(res => setTimeout(res, 1500)) // simulate delay

      // Example dummy call (replace with real API)
      await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        body: JSON.stringify({ filename: files[0].name })
      })

      toast.success('File uploaded successfully!')
      setFiles([])
    } catch (error) {
      toast.error('Failed to upload file. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveFile = (file: File) => setFiles(prev => prev.filter(f => f.name !== file.name))

  const handleRemoveAllFiles = () => setFiles([])

  // 🔹 Styles
  const dropzoneStyles = {
    border: '2px dashed #D0D0E3',
    borderRadius: 3,
    bgcolor: '#F9F9FF',
    p: 24,
    width: '60%',
    mx: 'auto', // center horizontally
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'border-color 0.2s ease-in-out',
    '&:hover': { borderColor: '#5E5CE6' }
  }

  return (
    <Box display='flex' flexDirection='column' alignItems='center' mt={4}>
      {/* Drop Area */}
      <Box {...getRootProps()} sx={dropzoneStyles}>
        <input {...getInputProps()} />
        <Box display='flex' flexDirection='column' alignItems='center'>
          <i className='tabler-cloud-upload text-5xl' style={{ color: '#5E5CE6', marginBottom: 4 }} />

          <Typography fontWeight={500}>
            Drag & drop files or{' '}
            <Typography component='span' color='primary' sx={{ cursor: 'pointer' }}>
              Browse
            </Typography>
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            PDF only (max 5 MB)
          </Typography>
        </Box>
      </Box>

      {/* Uploaded Files List */}
      {files.length > 0 && (
        <Box mt={4} width={'60%'}>
          <List sx={{ p: 0 }}>
            {files.map(file => (
              <ListItem
                key={file.name}
                sx={{
                  border: '1px solid #E0E0E0',
                  borderRadius: 2,
                  mb: 2,
                  px: 2,
                  py: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <Box display='flex' alignItems='center' gap={2}>
                  <Avatar sx={{ bgcolor: '#E7E7FB', color: '#5E5CE6' }}>
                    <i className='tabler-file-description' />
                  </Avatar>
                  <Box>
                    <Typography fontWeight={500}>{file.name}</Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </Typography>
                  </Box>
                </Box>

                <IconButton onClick={() => handleRemoveFile(file)}>
                  <i className='tabler-x text-lg' />
                </IconButton>
              </ListItem>
            ))}
          </List>

          {/* Action Buttons */}
          <Box display='flex' justifyContent='flex-end' gap={2} mt={2}>
            <Button color='error' variant='outlined' onClick={handleRemoveAllFiles}>
              Remove All
            </Button>
            <Button
              variant='contained'
              disabled={!files.length || uploading}
              onClick={handleUpload}
              sx={{
                bgcolor: '#5E5CE6',
                textTransform: 'none',
                '&:hover': { bgcolor: '#4C4AD8' }
              }}
              startIcon={uploading ? <CircularProgress size={18} sx={{ color: 'white' }} /> : null}
            >
              {uploading ? 'Uploading...' : 'Upload File'}
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  )
}
