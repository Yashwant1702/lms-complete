import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'

const initialState = {
  certificates: []
}

export const getMyCertificates = createAsyncThunk('certificates/getMine', async () => {
  try {
    const response = await axiosInstance.get('/certificates')
    return response.data
  } catch (error) {
    toast.error(error?.response?.data?.message)
    throw error
  }
})

const certificateSlice = createSlice({
  name: 'certificate',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getMyCertificates.fulfilled, (state, action) => {
      state.certificates = action.payload?.certificates || []
    })
  }
})

export default certificateSlice.reducer
