import { FiMenu } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

import Footer from '../components/Footer'
import { logout } from '../redux/slices/AuthSlice';

function HomeLayout({ children }) {

    const dispatch = useDispatch();

    const isLoggedIn = useSelector((state) => state?.auth?.isLoggedIn);
    const role = useSelector((state) => state?.auth?.role);
    const avatar = useSelector((state) => state?.auth?.data?.avatar?.secure_url)
    const name = useSelector((state) => state?.auth?.data?.name)
    const firstName = name ? name.split(' ')[0] : '';
    
    // Role checks
    const isSuperAdmin = role === 'SUPER_ADMIN';
    const isAdmin = role === 'ADMIN' || role === 'HR';
    const isTrainer = role === 'TRAINER';
    const isLearner = role === 'LEARNER' || role === 'USER';
    const isStaff = isSuperAdmin || isAdmin || isTrainer;

    async function onLogout() {
        await dispatch(logout())
    }

    return (
        <div className='relative'>
            <div className="drawer">
                <label htmlFor="my-drawer-2"></label>
                <input id="my-drawer-2" type="checkbox" className="drawer-toggle" />
                <div className="p-5">
                    <label htmlFor="my-drawer-2" className="drawer-button cursor-pointer">
                        <FiMenu size={"30px"} />
                    </label>
                </div>
                <div className="drawer-side z-10">
                    <label htmlFor="my-drawer-2" className="drawer-overlay"></label>
                    <ul className="menu p-4 pt-12 gap-8 w-60 lg:w-80 min-h-full bg-base-200 text-base-content text-xl">
                        {
                            isLoggedIn && (
                                <div className='rounded-full flex gap-4 items-center px-4 w-full'>
                                    <img src={avatar} alt="profile photo" className='w-12 h-12 rounded-full' />
                                    <p className='text-yellow-400 italic'>hello <br /> <span className='font-semibold capitalize text-white'>{firstName}</span></p>
                                </div>
                            )
                        }

                        {/* Super Admin Menu */}
                        {isLoggedIn && isSuperAdmin && (
                            <>
                                <li><Link to={'/superadmin/super-dashboard'}>Super Admin Dashboard</Link></li>
                                <li><Link to={'/superadmin/user-management'}>User Management</Link></li>
                                <li><Link to={'/superadmin/system-settings'}>System Settings</Link></li>
                            </>
                        )}

                        {/* Admin/HR Menu */}
                        {isLoggedIn && isAdmin && !isSuperAdmin && (
                            <>
                                <li><Link to={'/admin/dashboard'}>Admin Dashboard</Link></li>
                                <li><Link to={'/admin/reports'}>Reports</Link></li>
                                <li><Link to={'/admin/user-management'}>User Management</Link></li>
                                <li><Link to={'/admin/certificates/templates'}>Manage Templates</Link></li>
                            </>
                        )}

                        {/* Trainer Menu */}
                        {isLoggedIn && isTrainer && (
                            <>
                                <li><Link to={'/trainer/dashboard'}>Trainer Dashboard</Link></li>
                                <li><Link to={'/course/create'}>Create Course</Link></li>
                                <li><Link to={'/courses'}>All Courses</Link></li>
                            </>
                        )}

                        {/* Learner Menu */}
                        {isLoggedIn && isLearner && !isStaff && (
                            <>
                                <li><Link to={'/learner/dashboard'}>Learner Dashboard</Link></li>
                                <li><Link to={'/courses'}>All Courses</Link></li>
                                <li><Link to={'/certificates'}>My Certificates</Link></li>
                                <li><Link to={'/quizzes/history'}>Quiz History</Link></li>
                            </>
                        )}

                        {/* Common Links for all logged in users */}
                        {isLoggedIn && isStaff && (
                            <>
                                
                                <li><Link to={'/certificates'}>Certificates</Link></li>
                            </>
                        )}

                        {/* Public Links */}
                        <li><Link to={'/'}>Home</Link></li>
                        
                        <li><Link to={'/contact'}>Contact Us</Link></li>
                        <li><Link to={'/about'}>About Us</Link></li>

                        {/* Guest Links - Show when not logged in */}
                        {!isLoggedIn && (
                            <div className='w-full absolute bottom-12 px-4 left-0 flex flex-col gap-4 justify-center items-center'>
                                <Link to={'/login'} className='w-full'>
                                    <button className='btn-primary py-2 w-full font-semibold rounded-md '>
                                        LogIn
                                    </button>
                                </Link>
                                <Link to={'/signup'} className='w-full'>
                                    <button className='btn-secondary py-2 w-full font-semibold rounded-md '>
                                        SignUp
                                    </button>
                                </Link>
                            </div>
                        )}

                        {/* User Links - Show when logged in */}
                        {isLoggedIn && (
                            <>
                                <li>
                                    <Link to={'/profile'} className='w-full'>
                                        Profile
                                    </Link>
                                </li>
                                <div onClick={onLogout} className='w-full absolute bottom-12 left-0 px-4'>
                                    <button className='btn-secondary py-2 w-full font-semibold rounded-md '>
                                        LogOut
                                    </button>
                                </div>
                            </>
                        )}
                    </ul>
                </div>
            </div>
            {children}
            <Footer />
        </div>
    )
}

export default HomeLayout
