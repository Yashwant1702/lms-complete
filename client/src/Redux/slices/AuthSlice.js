import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

import axiosInstance from '../../Helpers/AxiosInstance';

const initialState = {
    isLoggedIn: localStorage.getItem("isLoggedIn") || false,
    role: localStorage.getItem("role") || "",
    permissions: JSON.parse(localStorage.getItem("permissions") || "[]"),
    data: JSON.parse(localStorage.getItem("data")) || {}
};

// Role hierarchy for navigation
const ROLE_DASHBOARD_MAP = {
    'SUPER_ADMIN': '/admin/super-dashboard',
    'ADMIN': '/admin/dashboard',
    'HR': '/admin/dashboard',
    'TRAINER': '/trainer/dashboard',
    'LEARNER': '/learner/dashboard',
    'USER': '/learner/dashboard'
};

// Helper function to safely get error message
const getErrorMessage = (error) => {
    if (error.response && error.response.data && error.response.data.message) {
        return error.response.data.message;
    }
    return 'An error occurred';
};

export const signup = createAsyncThunk("/auth/signup", async(data) => {
    try {
        toast.loading("Wait! Creating your account", {
            position: 'top-center'
        });
        const response = await axiosInstance.post('/user/signup', data);
        if (response.status === 201) {
            toast.dismiss();
            toast.success(response.data.message);
            return response.data;
        } else {
            toast.dismiss();
            toast.error(response.data.message);
            throw new Error(response.data.message);
        }
    } catch (error) {
        toast.dismiss();
        toast.error(getErrorMessage(error));
        throw error;
    }
});

export const login = createAsyncThunk("/auth/login", async(data) => {
    try {
        toast.loading("Wait! login in your account", {
            position: 'top-center'
        });
        const response = await axiosInstance.post('/user/login', data);
        if (response.status === 200) {
            toast.dismiss();
            toast.success(response.data.message);
            return response.data;
        } else {
            toast.dismiss();
            toast.error(response.data.message);
            throw new Error(response.data.message);
        }
    } catch (error) {
        toast.dismiss();
        toast.error(getErrorMessage(error));
        throw error;
    }
});

export const logout = createAsyncThunk("/auth/logout", async() => {
    try {
        toast.loading("Wait! logout in progress", {
            position: 'top-center'
        });
        const response = await axiosInstance.get('/user/logout');
        if (response.status === 200) {
            toast.dismiss();
            toast.success(response.data.message);
            return response.data;
        } else {
            toast.dismiss();
            toast.error(response.data.message);
            throw new Error(response.data.message);
        }
    } catch (error) {
        toast.dismiss();
        toast.error(getErrorMessage(error));
        throw error;
    }
});

export const forgotPassword = createAsyncThunk("/user/forgotPassword", async(data) => {
    try {
        toast.loading("Wait! sending request...", {
            position: 'top-center'
        });
        const response = await axiosInstance.post('/user/forgot-password', data);
        if (response.status === 200) {
            toast.dismiss();
            toast.success(response.data.message);
            return response.data;
        } else {
            toast.dismiss();
            toast.error(response.data.message);
            throw new Error(response.data.message);
        }
    } catch (error) {
        toast.dismiss();
        toast.error(getErrorMessage(error));
        throw error;
    }
});

export const resetPassword = createAsyncThunk("/user/resetPassword", async(data) => {
    try {
        toast.loading("Wait! resetting password...", {
            position: 'top-center'
        });
        const response = await axiosInstance.post('/user/reset/' + data.resetToken, {
            password: data.password
        });
        if (response.status === 200) {
            toast.dismiss();
            toast.success(response.data.message);
            return response.data;
        } else {
            toast.dismiss();
            toast.error(response.data.message);
            throw new Error(response.data.message);
        }
    } catch (error) {
        toast.dismiss();
        toast.error(getErrorMessage(error));
        throw error;
    }
});

export const changePassword = createAsyncThunk("/user/changePassword", async(data) => {
    try {
        toast.loading("Wait! changing password..", {
            position: 'top-center'
        });
        const response = await axiosInstance.put('/user/change-password', data);
        if (response.status === 200) {
            toast.dismiss();
            toast.success(response.data.message);
            return response.data;
        } else {
            toast.dismiss();
            toast.error(response.data.message);
            throw new Error(response.data.message);
        }
    } catch (error) {
        toast.dismiss();
        toast.error(getErrorMessage(error));
        throw error;
    }
});

export const editProfile = createAsyncThunk("/user/editProfile", async(data) => {
    try {
        toast.loading("Wait! update profile", {
            position: 'top-center'
        });
        const response = await axiosInstance.put('/user/update', data);
        if (response.status === 200) {
            toast.dismiss();
            toast.success(response.data.message);
            return response.data;
        } else {
            toast.dismiss();
            toast.error(response.data.message);
            throw new Error(response.data.message);
        }
    } catch (error) {
        toast.dismiss();
        toast.error(getErrorMessage(error));
        throw error;
    }
});

export const getProfile = createAsyncThunk("/user/myprofile", async() => {
    try {
        const response = await axiosInstance.get('/user/myprofile');
        return response.data;
    } catch (error) {
        toast.error(getErrorMessage(error));
        throw error;
    }
});

export const deleteProfile = createAsyncThunk("/user/deleteProfile", async(data) => {
    try {
        const response = await axiosInstance.delete('/user/delete-profile', data);
        if (response.status === 200) {
            toast.success(response.data.message);
            return response.data;
        } else {
            toast.dismiss();
            toast.error(response.data.message);
            throw new Error(response.data.message);
        }
    } catch (error) {
        toast.dismiss();
        toast.error(getErrorMessage(error));
        throw error;
    }
});

// Helper function to get dashboard route based on role
export const getDashboardRoute = (role) => {
    return ROLE_DASHBOARD_MAP[role] || '/learner/dashboard';
};

// Helper function to check if user has specific permission
export const hasPermission = (userPermissions, requiredPermission) => {
    if (!userPermissions || !requiredPermission) return false;
    return userPermissions.includes(requiredPermission);
};

// Helper function to check if user has any of the required roles
export const hasRole = (userRole, allowedRoles) => {
    if (!userRole || !allowedRoles) return false;
    if (Array.isArray(allowedRoles)) {
        return allowedRoles.includes(userRole);
    }
    return userRole === allowedRoles;
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setPermissions: (state, action) => {
            state.permissions = action.payload;
            localStorage.setItem("permissions", JSON.stringify(action.payload));
        },
        clearAuth: (state) => {
            localStorage.clear();
            state.isLoggedIn = false;
            state.data = {};
            state.role = "";
            state.permissions = [];
        }
    },
    extraReducers: (builder) => {
        builder.addCase(login.fulfilled, (state, action) => {
            localStorage.setItem("isLoggedIn", true);
            localStorage.setItem("data", JSON.stringify(action.payload.userData));
            localStorage.setItem("role", action.payload.userData.role);
            // Store permissions if available
            if (action.payload.userData.permissions) {
                localStorage.setItem("permissions", JSON.stringify(action.payload.userData.permissions));
                state.permissions = action.payload.userData.permissions;
            }
            state.isLoggedIn = true;
            state.data = action.payload.userData;
            state.role = action.payload.userData.role;
        });
        builder.addCase(signup.fulfilled, (state, action) => {
            localStorage.setItem("isLoggedIn", true);
            localStorage.setItem("data", JSON.stringify(action.payload.user));
            localStorage.setItem("role", action.payload.user.role);
            // Store permissions if available
            if (action.payload.user.permissions) {
                localStorage.setItem("permissions", JSON.stringify(action.payload.user.permissions));
                state.permissions = action.payload.user.permissions;
            }
            state.isLoggedIn = true;
            state.data = action.payload.user;
            state.role = action.payload.user.role;
        });
        builder.addCase(logout.fulfilled, (state) => {
            localStorage.clear();
            state.isLoggedIn = false;
            state.data = {};
            state.role = "";
            state.permissions = [];
        });
        builder.addCase(getProfile.fulfilled, (state, action) => {
            localStorage.setItem("data", JSON.stringify(action.payload.user));
            if (action.payload.user.permissions) {
                localStorage.setItem("permissions", JSON.stringify(action.payload.user.permissions));
                state.permissions = action.payload.user.permissions;
            }
            state.data = action.payload.user;
        });
        builder.addCase(deleteProfile.fulfilled, (state) => {
            localStorage.clear();
            state.isLoggedIn = false;
            state.data = {};
            state.role = "";
            state.permissions = [];
        });
    }
});

export const { setPermissions, clearAuth } = authSlice.actions;
export default authSlice.reducer;