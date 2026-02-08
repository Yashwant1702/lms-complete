import Chart, { ArcElement, BarElement, CategoryScale, Legend, LinearScale, Title, Tooltip } from 'chart.js/auto'
import { useEffect } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import { FaBook, FaCertificate, FaClock, FaTrophy } from 'react-icons/fa'
import { FiAward,FiBookOpen, FiPlayCircle } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom';

import HomeLayout from '../../layouts/HomeLayout'
import { getAllCourse } from '../../redux/slices/CourseSlice';

Chart.register(ArcElement, BarElement, CategoryScale, Legend, LinearScale, Title, Tooltip)

function LearnerDashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const Courses = useSelector((state) => state.course.courseData);
    const { data: userData } = useSelector((state) => state.auth);

    // Mock data for learner-specific metrics
    const enrolledCourses = Courses?.slice(0, 3) || [];
    const completedCourses = 2;
    const inProgressCourses = 3;
    const certificatesEarned = 2;

    const progressData = {
        labels: ["Completed", "In Progress"],
        datasets: [
            {
                data: [completedCourses, inProgressCourses],
                backgroundColor: ["green", "yellow"],
                borderWidth: 1
            }
        ]
    }

    const skillsData = {
        labels: ["Web Development", "Data Science", "UI/UX Design"],
        datasets: [
            {
                label: "Skill Level",
                data: [80, 45, 70],
                backgroundColor: ["blue", "purple", "orange"],
                borderWidth: 1
            }
        ],
    }

    const chartOptions = {
        plugins: {
            legend: {
                labels: {
                    color: 'white',
                    fontSize: 14
                }
            }
        },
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
    };

    useEffect(() => {
        (async () => {
            await dispatch(getAllCourse());
        })()
    }, [dispatch])

    return (
        <HomeLayout>
            <div className='flex flex-col gap-10 lg:pt-10 md:pt-10 pt-0 mb-10'>
                <div className='flex justify-between items-center lg:px-16 md:px-16 px-6'>
                    <div>
                        <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500'>My Learning Dashboard</h1>
                        <p className='text-slate-400 mt-2'>Welcome back, {userData?.name}</p>
                    </div>
                    <Link to={'/courses'} className='btn btn-primary normal-case'>
                        <FiBookOpen className='mr-2' /> Browse Courses
                    </Link>
                </div>

                {/* Quick Stats */}
                <div className='flex justify-around w-full lg:flex-row md:flex-row flex-col lg:px-16 md:px-16 px-6 py-3 gap-3'>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[150px]'>
                        <FaBook className='text-blue-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Enrolled</h1>
                        <p className='text-white font-bold text-4xl'>{enrolledCourses.length}</p>
                    </div>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[150px]'>
                        <FiPlayCircle className='text-yellow-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>In Progress</h1>
                        <p className='text-white font-bold text-4xl'>{inProgressCourses}</p>
                    </div>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[150px]'>
                        <FiAward className='text-green-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Completed</h1>
                        <p className='text-white font-bold text-4xl'>{completedCourses}</p>
                    </div>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[150px]'>
                        <FaCertificate className='text-purple-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Certificates</h1>
                        <p className='text-white font-bold text-4xl'>{certificatesEarned}</p>
                    </div>
                </div>

                {/* Charts */}
                <div className='w-full flex lg:flex-row md:flex-row flex-col lg:px-16 md:px-16 px-6 justify-between items-center gap-8'>
                    <div className='lg:w-[40%] w-full'>
                        <h2 className='font-bold text-xl text-slate-500 mb-4 text-center'>Course Progress</h2>
                        <Pie data={progressData} options={{ plugins: { legend: { labels: { color: 'white' } } } }} />
                    </div>
                    <div className='lg:w-[60%] w-full'>
                        <h2 className='font-bold text-xl text-slate-500 mb-4 text-center'>My Skills Progress</h2>
                        <Bar data={skillsData} options={chartOptions} />
                    </div>
                </div>

                {/* Continue Learning */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <h2 className='font-bold lg:text-2xl md:text-2xl text-2xl text-slate-500 mb-4'>Continue Learning</h2>
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                        {enrolledCourses.length > 0 ? enrolledCourses.map((course) => (
                            <div key={course?._id} className="card bg-base-200 hover:bg-base-300 transition-all cursor-pointer">
                                <figure className="px-4 pt-4">
                                    <img 
                                        src={course?.thumbnail?.secure_url || "https://via.placeholder.com/300x200"} 
                                        alt={course?.title} 
                                        className="rounded-xl h-40 object-cover w-full"
                                    />
                                </figure>
                                <div className="card-body">
                                    <h3 className="card-title text-lg">{course?.title}</h3>
                                    <p className="text-sm text-slate-400">{course?.category}</p>
                                    <div className="w-full bg-gray-700 rounded-full h-2.5 mt-2">
                                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${Math.floor(Math.random() * 80) + 10}%` }}></div>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1">{Math.floor(Math.random() * 80) + 10}% complete</p>
                                    <div className="card-actions justify-end mt-2">
                                        <button 
                                            onClick={() => navigate(`/course/${course?.title}/${course?._id}/lectures`, { state: course })}
                                            className="btn btn-primary btn-sm"
                                        >
                                            Continue
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="col-span-full text-center py-12 bg-base-200 rounded-lg">
                                <FiBookOpen className='text-6xl mx-auto text-slate-400 mb-4' />
                                <h3 className="text-xl font-semibold text-slate-400">No courses enrolled yet</h3>
                                <p className="text-slate-400 mt-2">Start your learning journey today!</p>
                                <Link to={'/courses'} className="btn btn-primary mt-4">Browse Courses</Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent Achievements */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <h2 className='font-bold lg:text-2xl md:text-2xl text-2xl text-slate-500 mb-4'>Recent Achievements</h2>
                    <div className='flex flex-wrap gap-4'>
                        <div className='flex items-center gap-4 p-4 bg-base-200 rounded-lg flex-1 min-w-[200px]'>
                            <FaTrophy className='text-yellow-500 text-3xl' />
                            <div>
                                <h3 className='font-semibold'>Course Completion</h3>
                                <p className='text-sm text-slate-400'>Completed "React Basics"</p>
                            </div>
                        </div>
                        <div className='flex items-center gap-4 p-4 bg-base-200 rounded-lg flex-1 min-w-[200px]'>
                            <FaCertificate className='text-green-500 text-3xl' />
                            <div>
                                <h3 className='font-semibold'>Certificate Earned</h3>
                                <p className='text-sm text-slate-400'>JavaScript Fundamentals</p>
                            </div>
                        </div>
                        <div className='flex items-center gap-4 p-4 bg-base-200 rounded-lg flex-1 min-w-[200px]'>
                            <FaClock className='text-blue-500 text-3xl' />
                            <div>
                                <h3 className='font-semibold'>Learning Streak</h3>
                                <p className='text-sm text-slate-400'>7 days in a row!</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </HomeLayout>
    )
}

export default LearnerDashboard
