import Chart, { ArcElement, BarElement, CategoryScale, Legend, LinearScale, Title, Tooltip } from 'chart.js/auto';
import { useEffect } from 'react';
import { Line, Pie } from 'react-chartjs-2';
import { FaChartLine, FaCog, FaShieldAlt, FaUsers,FaUserShield } from 'react-icons/fa';
import { FiEdit, FiSettings, FiTrash2 } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';

import HomeLayout from '../../layouts/HomeLayout';
import { deleteCourse, getAllCourse } from '../../redux/slices/CourseSlice';
import { getPaymentsRecord } from '../../redux/slices/RazorpaySlice';
import { getStats } from '../../redux/slices/StatSlice';

Chart.register(ArcElement, BarElement, CategoryScale, Legend, LinearScale, Title, Tooltip)

function SuperAdminDashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { allUserCount, subscribedCount } = useSelector((state) => state.stat);
    const { monthlySalesRecord } = useSelector((state) => state.razorpay);
    const Courses = useSelector((state) => state.course.courseData);
    const { data: userData } = useSelector((state) => state.auth);

    const userDataChart = {
        labels: ["Registered User", "Subscribed User", "Active Users", "Inactive Users"],
        datasets: [
            {
                label: "User details",
                data: [allUserCount, subscribedCount, Math.floor(allUserCount * 0.8), Math.floor(allUserCount * 0.2)],
                backgroundColor: ["yellow", "green", "blue", "red"],
                borderWidth: 1
            }
        ]
    }

    const salesData = {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        datasets: [
            {
                label: "Sales",
                data: monthlySalesRecord,
                pointBackgroundColor: ["rgb(255, 99, 132)"],
                borderWidth: 2,
            }
        ],
    }

    const userDataOptions = {
        plugins: {
            legend: {
                labels: {
                    color: 'white',
                    fontSize: 14
                }
            }
        }
    };

    const salesDataOptions = {
        scales: {
            x: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.2)',
                },
            },
            y: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.2)',
                },
            },
        },
        plugins: {
            legend: {
                labels: {
                    color: 'white',
                    fontSize: 14,
                },
            },
        },
    };

    useEffect(() => {
        (async () => {
            await dispatch(getAllCourse());
            await dispatch(getStats());
            await dispatch(getPaymentsRecord())
        })()
    }, [dispatch])

    async function onDelete(id) {
        const res = await dispatch(deleteCourse(id));
        if (res?.payload?.success) {
            await dispatch(getAllCourse())
        }
    }

    return (
        <HomeLayout>
            <div className='flex flex-col gap-10 lg:pt-10 md:pt-10 pt-0 mb-10'>
                <div className='flex justify-between items-center lg:px-16 md:px-16 px-6'>
                    <div>
                        <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500'>Super Admin Dashboard</h1>
                        <p className='text-slate-400 mt-2'>Welcome back, {userData?.name}</p>
                    </div>
                    <div className='flex gap-4'>
                        <Link to='/admin/system-settings' className='btn btn-warning normal-case'>
                            <FiSettings className='mr-2' /> System Settings
                        </Link>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className='flex justify-around w-full lg:flex-row md:flex-row flex-col lg:px-16 md:px-16 px-6 py-3 gap-3'>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[200px]'>
                        <FaUsers className='text-yellow-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Total Users</h1>
                        <p className='text-white font-bold text-4xl'>{allUserCount}</p>
                    </div>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[200px]'>
                        <FaUserShield className='text-blue-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Admins</h1>
                        <p className='text-white font-bold text-4xl'>5</p>
                    </div>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[200px]'>
                        <FaShieldAlt className='text-green-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Trainers</h1>
                        <p className='text-white font-bold text-4xl'>12</p>
                    </div>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[200px]'>
                        <FaChartLine className='text-purple-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Active Learners</h1>
                        <p className='text-white font-bold text-4xl'>{subscribedCount}</p>
                    </div>
                </div>

                {/* Charts */}
                <div className='w-full flex lg:flex-row md:flex-row flex-col lg:px-16 md:px-16 px-6 justify-between items-center gap-8'>
                    <div className='lg:w-[30%] lg:h-96 md:w-[30%] md:h-96 w-full flex flex-col gap-10'>
                        <Pie data={userDataChart} options={userDataOptions} />
                    </div>
                    <div className='w-full lg:w-[70%] md:w-[70%]'>
                        <Line data={salesData} options={salesDataOptions} />
                    </div>
                </div>

                {/* Admin Management Quick Links */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <h2 className='font-bold lg:text-2xl md:text-2xl text-2xl text-slate-500 mb-4'>Administration</h2>
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
                        <Link to='/admin/user-management' className='card bg-base-200 hover:bg-base-300 transition-all'>
                            <div className='card-body items-center text-center'>
                                <FaUsers className='text-4xl text-blue-500' />
                                <h3 className='card-title'>User Management</h3>
                                <p className='text-sm text-slate-400'>Manage all system users</p>
                            </div>
                        </Link>
                        <Link to='/admin/course-management' className='card bg-base-200 hover:bg-base-300 transition-all'>
                            <div className='card-body items-center text-center'>
                                <FaCog className='text-4xl text-green-500' />
                                <h3 className='card-title'>Course Management</h3>
                                <p className='text-sm text-slate-400'>Manage all courses</p>
                            </div>
                        </Link>
                        <Link to='/admin/reports' className='card bg-base-200 hover:bg-base-300 transition-all'>
                            <div className='card-body items-center text-center'>
                                <FaChartLine className='text-4xl text-purple-500' />
                                <h3 className='card-title'>Reports & Analytics</h3>
                                <p className='text-sm text-slate-400'>View system reports</p>
                            </div>
                        </Link>
                        <Link to='/admin/system-settings' className='card bg-base-200 hover:bg-base-300 transition-all'>
                            <div className='card-body items-center text-center'>
                                <FiSettings className='text-4xl text-orange-500' />
                                <h3 className='card-title'>System Settings</h3>
                                <p className='text-sm text-slate-400'>Configure system</p>
                            </div>
                        </Link>
                    </div>
                </div>

                {/* Course Overview */}
                <div className='w-full flex lg:flex-row md:flex-row flex-col lg:px-16 md:px-16 px-6 justify-between items-center gap-6 lg:gap-2 md:gap-2'>
                    <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500'>Course Overview</h1>
                    <Link to={'/course/create'} className='w-full lg:w-fit md:w-fit'>
                        <button className='btn btn-success normal-case text-white font-semibold w-full lg:w-fit md:w-fit'>Create new course</button>
                    </Link>
                </div>

                <div className="overflow-x-auto lg:px-16 md:px-16 px-6 w-full">
                    <table className="table text-center">
                        <thead>
                            <tr className='text-white text-xl'>
                                <th>S No.</th>
                                <th>Course Title</th>
                                <th>Course Category</th>
                                <th>Instructor</th>
                                <th>Lectures</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Courses?.map((course, idx) => {
                                return (
                                    <tr key={course?._id} className='hover:bg-base-300'>
                                        <th className='capitalize lg:text-xl'>{idx + 1}</th>
                                        <td className='capitalize lg:text-xl'>
                                            <button onClick={() => navigate(`/course/${course?.title}/${course?._id}/lectures`, { state: Courses[idx] })} className='capitalize'>
                                                {course?.title}
                                            </button>
                                        </td>
                                        <td className='capitalize lg:text-xl'>{course?.category}</td>
                                        <td className='capitalize lg:text-xl'>{course?.createdBy}</td>
                                        <td className='capitalize lg:text-xl'>{course?.numberOfLectures}</td>
                                        <td className='flex items-center gap-4 justify-center'>
                                            <button onClick={() => navigate(`/course/${course?.title}/${course?._id}/editCourse`, { state: Courses[idx] })} className=" text-blue-500 font-semibold hover:text-blue-700 text-xl">
                                                <FiEdit />
                                            </button>
                                            <button className="text-red-500 font-semibold hover:text-red-700 text-xl" onClick={() => onDelete(course?._id)}>
                                                <FiTrash2 />
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </HomeLayout>
    )
}

export default SuperAdminDashboard
