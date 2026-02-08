import { Schema, model } from "mongoose";
import bcrypt from 'bcryptjs'
import JWT from 'jsonwebtoken'
import crypto from 'crypto'

// Role hierarchy for permission inheritance
const ROLE_HIERARCHY = {
    'SUPER_ADMIN': 5,
    'ADMIN': 4,
    'HR': 4,
    'TRAINER': 3,
    'LEARNER': 1,
    'USER': 1
}

// Permission definitions
const PERMISSIONS = {
    // User management permissions
    'user:create': ['SUPER_ADMIN', 'ADMIN', 'HR'],
    'user:read': ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'],
    'user:update': ['SUPER_ADMIN', 'ADMIN', 'HR'],
    'user:delete': ['SUPER_ADMIN', 'ADMIN'],
    'user:manage_roles': ['SUPER_ADMIN', 'ADMIN'],

    // Course management permissions
    'course:create': ['SUPER_ADMIN', 'ADMIN', 'TRAINER'],
    'course:read': ['SUPER_ADMIN', 'ADMIN', 'TRAINER', 'LEARNER'],
    'course:update': ['SUPER_ADMIN', 'ADMIN', 'TRAINER'],
    'course:delete': ['SUPER_ADMIN', 'ADMIN'],
    'course:publish': ['SUPER_ADMIN', 'ADMIN', 'TRAINER'],

    // Assessment permissions
    'assessment:create': ['SUPER_ADMIN', 'ADMIN', 'TRAINER'],
    'assessment:read': ['SUPER_ADMIN', 'ADMIN', 'TRAINER', 'LEARNER'],
    'assessment:update': ['SUPER_ADMIN', 'ADMIN', 'TRAINER'],
    'assessment:delete': ['SUPER_ADMIN', 'ADMIN'],
    'assessment:grade': ['SUPER_ADMIN', 'ADMIN', 'TRAINER'],

    // Report permissions
    'report:view': ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'],
    'report:export': ['SUPER_ADMIN', 'ADMIN', 'HR'],
    'report:analytics': ['SUPER_ADMIN', 'ADMIN'],

    // System configuration
    'system:config': ['SUPER_ADMIN'],
    'system:settings': ['SUPER_ADMIN', 'ADMIN'],

    // Certificate permissions
    'certificate:create': ['SUPER_ADMIN', 'ADMIN', 'TRAINER'],
    'certificate:issue': ['SUPER_ADMIN', 'ADMIN', 'TRAINER'],
    'certificate:revoke': ['SUPER_ADMIN', 'ADMIN'],

    // Organization permissions
    'organization:manage': ['SUPER_ADMIN', 'ADMIN', 'HR'],
    'organization:view': ['SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER']
}

const userSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        minLength: [3, 'Name must be at least 3 character'],
        maxLength: [50, 'Name should be less than 50 character'],
        lowercase: true,
        trim: true
    },
    email: {
        type: String,
        unique: true,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
        match: [/^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/, 'Please Enter a valid email address']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minLength: [8, 'Password must be at least 8 character '],
        match: [/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/, 'Password must be contains at least one uppercase and one lowercase and one digit and one special character'],
        select: false
    },
    avatar: {
        public_id: {
            type: String
        },
        secure_url: {
            type: String
        }
    },
    role: {
        type: String,
        enum: ['USER', 'ADMIN', 'HR', 'TRAINER', 'LEARNER', 'SUPER_ADMIN'],
        default: 'LEARNER'
    },
    // Additional role fields
    organization: {
        type: Schema.Types.ObjectId,
        ref: 'Organization',
        default: null
    },
    department: {
        type: String,
        trim: true,
        default: ''
    },
    jobTitle: {
        type: String,
        trim: true,
        default: ''
    },
    permissions: {
        type: [String],
        default: []
    },
    customPermissions: {
        type: [String],
        default: []
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date,
        default: null
    },
    passwordChangedAt: {
        type: Date,
        default: Date.now
    },
    forgotPasswordToken: String,
    forgotPasswordExpiry: Date,
    subscription: {
        id: String,
        status: String
    },
    // Learner-specific fields
    enrolledCourses: [{
        type: Schema.Types.ObjectId,
        ref: 'Course'
    }],
    completedCourses: [{
        type: Schema.Types.ObjectId,
        ref: 'Course'
    }],
    // Trainer-specific fields
    assignedCourses: [{
        type: Schema.Types.ObjectId,
        ref: 'Course'
    }],
    // Admin/HR-specific fields
    adminNotes: {
        type: String,
        default: ''
    }
}, { timestamps: true })

userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next()
    }
    this.password = await bcrypt.hash(this.password, 10)

    // Assign default permissions based on role
    if (this.isModified('role') && this.permissions.length === 0) {
        this.permissions = Object.entries(PERMISSIONS)
            .filter(([_, roles]) => roles.includes(this.role))
            .map(([perm]) => perm)
    }
    next()
})

userSchema.methods = {
    generateToken: async function() {
        return await JWT.sign({
                id: this._id,
                email: this.email,
                subscription: this.subscription,
                role: this.role,
                permissions: this.permissions,
                organization: this.organization
            },
            process.env.JWT_SECRET
        )
    },
    generateResetToken: async function() {
        const resetToken = crypto.randomBytes(20).toString('hex')
        this.forgotPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex')
        this.forgotPasswordExpiry = Date.now() + 15 * 60 * 1000

        return resetToken
    },
    hasPermission: function(permission) {
        // Check if user has specific permission
        if (this.permissions.includes(permission)) return true
        if (this.customPermissions && this.customPermissions.includes(permission)) return true

        // Check role-based permission
        if (PERMISSIONS[permission] && PERMISSIONS[permission].includes(this.role)) return true

        // Super admin has all permissions
        if (this.role === 'SUPER_ADMIN') return true

        return false
    },
    hasRole: function(...roles) {
        return roles.includes(this.role)
    },
    hasMinRole: function(minRole) {
        const userLevel = ROLE_HIERARCHY[this.role] || 0
        const minLevel = ROLE_HIERARCHY[minRole] || 0
        return userLevel >= minLevel
    },
    getDashboardRoute: function() {
        switch (this.role) {
            case 'SUPER_ADMIN':
                return '/admin/super-dashboard'
            case 'ADMIN':
            case 'HR':
                return '/admin/dashboard'
            case 'TRAINER':
                return '/trainer/dashboard'
            case 'LEARNER':
            case 'USER':
                return '/learner/dashboard'
            default:
                return '/'
        }
    }
}

// Static method to get default permissions for a role
userSchema.statics.getDefaultPermissions = function(role) {
    return Object.entries(PERMISSIONS)
        .filter(([_, roles]) => roles.includes(role))
        .map(([perm]) => perm)
}

// Method to assign permissions based on role
userSchema.methods.assignRolePermissions = async function() {
    const defaultPerms = User.getDefaultPermissions(this.role)
    this.permissions = [...new Set([...this.permissions, ...defaultPerms])]
    await this.save()
    return this
}

const User = model('User', userSchema)

export default User
export { ROLE_HIERARCHY, PERMISSIONS }