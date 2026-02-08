import { useEffect, useState } from 'react';
import { FaEdit, FaSearch, FaTrash, FaUserCheck,FaUserTimes } from 'react-icons/fa';
import { FiPlus } from 'react-icons/fi';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import axiosInstance from '../../Helpers/AxiosInstance';
import HomeLayout from '../../layouts/HomeLayout';

function UserManagement() {
    const { data: currentUser } = useSelector((state) => state.auth);
    
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        pages: 1
    });
    const [filters, setFilters] = useState({
        role: '',
        isActive: '',
        search: ''
    });
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'LEARNER',
        department: '',
        jobTitle: ''
    });

    // Fetch users
    const fetchUsers = async (page = 1) => {
        setLoading(true);
        try {
            const activeFilters = {};
            Object.keys(filters).forEach(key => {
                if (filters[key] !== '') {
                    activeFilters[key] = filters[key];
                }
            });
            
            const params = new URLSearchParams({
                page,
                limit: pagination.limit,
                ...activeFilters
            });
            
            const response = await axiosInstance.get(`/user/admin/all-users?${params}`);
            if (response.data.success) {
                setUsers(response.data.data);
                setPagination(response.data.pagination);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error fetching users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filters]);

    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            let response;
            if (editingUser) {
                response = await axiosInstance.put(`/user/admin/user/${editingUser._id}/role`, formData);
                toast.success('User updated successfully');
            } else {
                response = await axiosInstance.post('/user/admin/create-user', formData);
                toast.success('User created successfully');
            }
            
            if (response.data.success) {
                setShowModal(false);
                setEditingUser(null);
                setFormData({
                    name: '',
                    email: '',
                    password: '',
                    role: 'LEARNER',
                    department: '',
                    jobTitle: ''
                });
                fetchUsers();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Operation failed');
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
            department: user.department || '',
            jobTitle: user.jobTitle || ''
        });
        setShowModal(true);
    };

    const handleToggleStatus = async (user) => {
        try {
            const endpoint = user.isActive 
                ? `/user/admin/user/${user._id}/deactivate`
                : `/user/admin/user/${user._id}/activate`;
            
            const response = await axiosInstance.put(endpoint);
            if (response.data.success) {
                toast.success(`User ${user.isActive ? 'deactivated' : 'activated'} successfully`);
                fetchUsers();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Operation failed');
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            return;
        }
        
        try {
            const response = await axiosInstance.delete(`/user/admin/user/${userId}`);
            if (response.data.success) {
                toast.success('User deleted successfully');
                fetchUsers();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Delete failed');
        }
    };

    const getRoleBadgeClass = (role) => {
        switch(role) {
            case 'SUPER_ADMIN': return 'badge-error';
            case 'ADMIN': return 'badge-warning';
            case 'HR': return 'badge-info';
            case 'TRAINER': return 'badge-success';
            case 'LEARNER': return 'badge-neutral';
            default: return 'badge-ghost';
        }
    };

    return (
        <HomeLayout>
            <div className='flex flex-col gap-6 lg:pt-10 md:pt-10 pt-0 mb-10'>
                <div className='flex justify-between items-center lg:px-16 md:px-16 px-6'>
                    <div>
                        <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500'>User Management</h1>
                        <p className='text-slate-400 mt-2'>Manage system users and their roles</p>
                    </div>
                    <button 
                        onClick={() => {
                            setEditingUser(null);
                            setFormData({
                                name: '',
                                email: '',
                                password: '',
                                role: 'LEARNER',
                                department: '',
                                jobTitle: ''
                            });
                            setShowModal(true);
                        }}
                        className='btn btn-primary normal-case'
                    >
                        <FiPlus className='mr-2' /> Add New User
                    </button>
                </div>

                {/* Filters */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <div className='flex flex-wrap gap-4 bg-base-200 p-4 rounded-lg'>
                        <div className='flex-1 min-w-[200px]'>
                            <label className='label'>
                                <span className='label-text'>Search</span>
                            </label>
                            <div className='relative'>
                                <input 
                                    type='text' 
                                    name='search'
                                    placeholder='Search by name or email' 
                                    className='input input-bordered w-full pl-10'
                                    value={filters.search}
                                    onChange={handleFilterChange}
                                />
                                <FaSearch className='absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400' />
                            </div>
                        </div>
                        <div className='w-48'>
                            <label className='label'>
                                <span className='label-text'>Role</span>
                            </label>
                            <select 
                                name='role' 
                                className='select select-bordered w-full'
                                value={filters.role}
                                onChange={handleFilterChange}
                            >
                                <option value=''>All Roles</option>
                                <option value='SUPER_ADMIN'>Super Admin</option>
                                <option value='ADMIN'>Admin</option>
                                <option value='HR'>HR</option>
                                <option value='TRAINER'>Trainer</option>
                                <option value='LEARNER'>Learner</option>
                            </select>
                        </div>
                        <div className='w-48'>
                            <label className='label'>
                                <span className='label-text'>Status</span>
                            </label>
                            <select 
                                name='isActive' 
                                className='select select-bordered w-full'
                                value={filters.isActive}
                                onChange={handleFilterChange}
                            >
                                <option value=''>All Status</option>
                                <option value='true'>Active</option>
                                <option value='false'>Inactive</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Users Table */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <div className='overflow-x-auto'>
                        <table className='table text-center'>
                            <thead>
                                <tr className='text-white text-lg'>
                                    <th>S No.</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Department</th>
                                    <th>Status</th>
                                    <th>Joined</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan='8' className='py-8'>
                                            <span className='loading loading-spinner loading-lg text-primary'></span>
                                        </td>
                                    </tr>
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan='8' className='py-8 text-slate-400'>
                                            No users found
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user, idx) => (
                                        <tr key={user._id} className='hover:bg-base-300'>
                                            <th className='lg:text-lg'>{idx + 1 + (pagination.page - 1) * pagination.limit}</th>
                                            <td className='lg:text-lg'>{user.name}</td>
                                            <td className='lg:text-lg'>{user.email}</td>
                                            <td>
                                                <span className={`badge ${getRoleBadgeClass(user.role)} lg:text-sm`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className='lg:text-lg'>{user.department || '-'}</td>
                                            <td>
                                                <span className={`badge ${user.isActive ? 'badge-success' : 'badge-error'} lg:text-sm`}>
                                                    {user.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className='lg:text-lg'>{new Date(user.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <div className='flex justify-center gap-2'>
                                                    <button 
                                                        onClick={() => handleEdit(user)}
                                                        className='btn btn-ghost btn-sm text-blue-500'
                                                        title='Edit'
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleToggleStatus(user)}
                                                        className={`btn btn-ghost btn-sm ${user.isActive ? 'text-orange-500' : 'text-green-500'}`}
                                                        title={user.isActive ? 'Deactivate' : 'Activate'}
                                                    >
                                                        {user.isActive ? <FaUserTimes /> : <FaUserCheck />}
                                                    </button>
                                                    {currentUser.role === 'SUPER_ADMIN' && user.role !== 'SUPER_ADMIN' && (
                                                        <button 
                                                            onClick={() => handleDelete(user._id)}
                                                            className='btn btn-ghost btn-sm text-red-500'
                                                            title='Delete'
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className='flex justify-center gap-2 mt-4'>
                        <button 
                            className='btn btn-sm'
                            disabled={pagination.page === 1}
                            onClick={() => fetchUsers(pagination.page - 1)}
                        >
                            Previous
                        </button>
                        <span className='flex items-center px-4'>
                            Page {pagination.page} of {pagination.pages}
                        </span>
                        <button 
                            className='btn btn-sm'
                            disabled={pagination.page === pagination.pages}
                            onClick={() => fetchUsers(pagination.page + 1)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className='modal modal-open'>
                    <div className='modal-box'>
                        <h3 className='font-bold text-lg mb-4'>
                            {editingUser ? 'Edit User' : 'Create New User'}
                        </h3>
                        <form onSubmit={handleSubmit}>
                            <div className='form-control'>
                                <label className='label'>
                                    <span className='label-text'>Name</span>
                                </label>
                                <input 
                                    type='text' 
                                    name='name'
                                    placeholder='Full Name' 
                                    className='input input-bordered'
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className='form-control'>
                                <label className='label'>
                                    <span className='label-text'>Email</span>
                                </label>
                                <input 
                                    type='email' 
                                    name='email'
                                    placeholder='Email Address' 
                                    className='input input-bordered'
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    required
                                    disabled={!!editingUser}
                                />
                            </div>
                            {!editingUser && (
                                <div className='form-control'>
                                    <label className='label'>
                                        <span className='label-text'>Password</span>
                                    </label>
                                    <input 
                                        type='password' 
                                        name='password'
                                        placeholder='Password' 
                                        className='input input-bordered'
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        required={!editingUser}
                                    />
                                </div>
                            )}
                            <div className='form-control'>
                                <label className='label'>
                                    <span className='label-text'>Role</span>
                                </label>
                                <select 
                                    name='role' 
                                    className='select select-bordered'
                                    value={formData.role}
                                    onChange={handleInputChange}
                                >
                                    <option value='LEARNER'>Learner</option>
                                    <option value='TRAINER'>Trainer</option>
                                    <option value='HR'>HR</option>
                                    <option value='ADMIN'>Admin</option>
                                    <option value='SUPER_ADMIN'>Super Admin</option>
                                </select>
                            </div>
                            <div className='form-control'>
                                <label className='label'>
                                    <span className='label-text'>Department</span>
                                </label>
                                <input 
                                    type='text' 
                                    name='department'
                                    placeholder='Department' 
                                    className='input input-bordered'
                                    value={formData.department}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className='form-control'>
                                <label className='label'>
                                    <span className='label-text'>Job Title</span>
                                </label>
                                <input 
                                    type='text' 
                                    name='jobTitle'
                                    placeholder='Job Title' 
                                    className='input input-bordered'
                                    value={formData.jobTitle}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className='modal-action'>
                                <button 
                                    type='button' 
                                    className='btn'
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button type='submit' className='btn btn-primary'>
                                    {editingUser ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                    <div className='modal-backdrop' onClick={() => setShowModal(false)}></div>
                </div>
            )}
        </HomeLayout>
    );
}

export default UserManagement;
