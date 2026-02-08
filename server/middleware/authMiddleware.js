import createError from "../utils/error.js"
import JWT from 'jsonwebtoken'
import User, { ROLE_HIERARCHY, PERMISSIONS } from '../models/userModel.js'

export const isLoggedIn = async(req, res, next) => {
    const { token } = req.cookies

    if (!token) {
        return next(createError(401, "Please log in again"))
    }
    const userDetails = await JWT.verify(token, process.env.JWT_SECRET)
    req.user = userDetails

    next()
}

export const authorizedRole = (...roles) => async(req, res, next) => {
    const currentUserRole = req.user.role

    if (!currentUserRole) {
        return next(createError(401, "Authentication required"))
    }

    // Super admin has access to everything
    if (currentUserRole === 'SUPER_ADMIN') {
        return next()
    }

    // Check if user's role is in the allowed roles
    if (!roles.includes(currentUserRole)) {
        return next(createError(403, "You do not have permission to access this resource"))
    }

    next()
}

export const authorizedPermission = (...permissions) => async(req, res, next) => {
    const userRole = req.user.role
    const userPermissions = req.user.permissions || []

    // Super admin has all permissions
    if (userRole === 'SUPER_ADMIN') {
        return next()
    }

    // Check if user has any of the required permissions
    const hasPermission = permissions.some(permission => {
        // Check direct permission
        if (userPermissions.includes(permission)) return true

        // Check role-based permission
        if (PERMISSIONS[permission] && PERMISSIONS[permission].includes(userRole)) return true

        return false
    })

    if (!hasPermission) {
        return next(createError(403, "You do not have the required permission"))
    }

    next()
}

export const authorizedMinRole = (minRole) => async(req, res, next) => {
    const userRole = req.user.role

    if (!userRole) {
        return next(createError(401, "Authentication required"))
    }

    // Super admin always passes
    if (userRole === 'SUPER_ADMIN') {
        return next()
    }

    const userLevel = ROLE_HIERARCHY[userRole] || 0
    const minLevel = ROLE_HIERARCHY[minRole] || 0

    if (userLevel < minLevel) {
        return next(createError(403, `This action requires at least ${minRole} role`))
    }

    next()
}

export const verifySubscription = async(req, res, next) => {
    const { id } = req.user
    const user = await User.findById(id)
    const subscription = user.subscription && user.subscription.status ? user.subscription.status : null
    const currentUserRole = user.role

    // Admins, Trainers, and Super Admins don't need subscription
    if (['ADMIN', 'TRAINER', 'SUPER_ADMIN', 'HR'].includes(currentUserRole)) {
        return next()
    }

    if (subscription !== 'active') {
        return next(createError(403, "Please subscribe to access this"))
    }
    next()
}

export const checkAccountStatus = async(req, res, next) => {
    const { id } = req.user
    const user = await User.findById(id)

    if (!user.isActive) {
        return next(createError(403, "Your account has been deactivated. Please contact an administrator."))
    }

    next()
}

// Middleware to attach full user object to request
export const attachUser = async(req, res, next) => {
    try {
        const { id } = req.user
        const user = await User.findById(id)

        if (!user) {
            return next(createError(404, "User not found"))
        }

        req.userFull = user
        next()
    } catch (error) {
        next(createError(500, "Error fetching user data"))
    }
}

// Middleware for organization-based access control
export const authorizeOrganization = async(req, res, next) => {
    const userRole = req.user.role
    const userOrg = req.user.organization

    // Super admin and system admins bypass organization checks
    if (['SUPER_ADMIN'].includes(userRole)) {
        return next()
    }

    // For other roles, organization check should be done at route level
    next()
}