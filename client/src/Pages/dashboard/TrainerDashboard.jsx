import Chart, { ArcElement, BarElement, CategoryScale, Legend, LinearScale, Title, Tooltip } from 'chart.js/auto'
import { useEffect } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import { FaBook, FaChartLine, FaGraduationCap,FaUsers } from 'react-icons/fa'
import { FiBookOpen,FiEdit, FiPlus, FiTrash2 } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom';

import HomeLayout from '../../layouts/HomeLayout'
import { deleteCourse, getAllCourse } from '../../redux/slices/CourseSlice';
import { getStats } from '../../redux/slices/StatSlice';

Chart.register(ArcElement, BarElement, CategoryScale, Legend, LinearScale, Title, Tooltip)

function TrainerDashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const Courses = useSelector((state) => state.course.courseData);
    const { data: userData } = useSelector((state) => state.auth);

    // Mock data for trainer-specific metrics
    const myCourses = Courses?.filter(course => course.createdBy === userData?.name) || [];
    const totalStudents = 150; // This would come from API
    const activeStudents = 120;
    const completedCourses = 45;

    const studentProgressData = {
        labels: ["In Progress", "Completed", "Not Started"],
        datasets: [
            {
                label: "Student Progress",
                data: [60, 30, 10],
                backgroundColor: ["yellow", "green", "red"],
                borderWidth: 1
            }
        ]
    }

    const coursePerformanceData = {
        labels: myCourses.map(c => c.title) || ["Course 1", "Course 2"],
        datasets: [
            {
                label: "Enrollments",
                data: [45, 32],
                backgroundColor: ["blue", "purple"],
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
            await dispatch(getStats());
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
                        <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500'>Trainer Dashboard</h1>
                        <p className='text-slate-400 mt-2'>Welcome back, {userData?.name}</p>
                    </div>
                    <Link to={'/course/create'} className='btn btn-primary normal-case'>
                        <FiPlus className='mr-2' /> Create Course
                    </Link>
                </div>

                {/* Quick Stats */}
                <div className='flex justify-around w-full lg:flex-row md:flex-row flex-col lg:px-16 md:px-16 px-6 py-3 gap-3'>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[150px]'>
                        <FaBook className='text-blue-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>My Courses</h1>
                        <p className='text-white font-bold text-4xl'>{myCourses.length}</p>
                    </div>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[150px]'>
                        <FaUsers className='text-green-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Total Students</h1>
                        <p className='text-white font-bold text-4xl'>{totalStudents}</p>
                    </div>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[150px]'>
                        <FaChartLine className='text-yellow-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Active Students</h1>
                        <p className='text-white font-bold text-4xl'>{activeStudents}</p>
                    </div>
                    <div className='flex flex-col items-center gap-4 p-4 bg-base-200 rounded-lg min-w-[150px]'>
                        <FaGraduationCap className='text-purple-500 text-4xl' />
                        <h1 className='font-bold text-2xl text-slate-500'>Completions</h1>
                        <p className='text-white font-bold text-4xl'>{completedCourses}</p>
                    </div>
                </div>

                {/* Charts */}
                <div className='w-full flex lg:flex-row md:flex-row flex-col lg:px-16 md:px-16 px-6 justify-between items-center gap-8'>
                    <div className='lg:w-[40%] w-full'>
                        <h2 className='font-bold text-xl text-slate-500 mb-4 text-center'>Student Progress Distribution</h2>
                        <Pie data={studentProgressData} options={chartOptions} />
                    </div>
                    <div className='lg:w-[60%] w-full'>
                        <h2 className='font-bold text-xl text-slate-500 mb-4 text-center'>Course Performance</h2>
                        <Bar data={coursePerformanceData} options={chartOptions} />
                    </div>
                </div>

                {/* My Courses */}
                <div className='w-full flex lg:flex-row md:flex-row flex-col lg:px-16 md:px-16 px-6 justify-between items-center gap-6 lg:gap-2 md:gap-2'>
                    <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500'>My Courses</h1>
                    <Link to={'/course/create'} className='w-full lg:w-fit md:w-fit'>
                        <button className='btn btn-primary normal-case text-white font-semibold w-full lg:w-fit md:w-fit'>Add New Course</button>
                    </Link>
                </div>

                <div className="overflow-x-auto lg:px-16 md:px-16 px-6 w-full">
                    <table className="table text-center">
                        <thead>
                            <tr className='text-white text-xl'>
                                <th>S No.</th>
                                <th>Course Title</th>
                                <th>Category</th>
                                <th>Lectures</th>
                                <th>Students</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {myCourses.length > 0 ? myCourses.map((course, idx) => {
                                return (
                                    <tr key={course?._id} className='hover:bg-base-300'>
                                        <th className='capitalize lg:text-xl'>{idx + 1}</th>
                                        <td className='capitalize lg:text-xl'>
                                            <button onClick={() => navigate(`/course/${course?.title}/${course?._id}/lectures`, { state: course })} className='capitalize hover:underline'>
                                                {course?.title}
                                            </button>
                                        </td>
                                        <td className='capitalize lg:text-xl'>{course?.category}</td>
                                        <td className='capitalize lg:text-xl'>{course?.numberOfLectures}</td>
                                        <td className='capitalize lg:text-xl'>{Math.floor(Math.random() * 50) + 10}</td>
                                        <td className='flex items-center gap-4 justify-center'>
                                            <button onClick={() => navigate(`/course/${course?.title}/${course?._id}/editCourse`, { state: course })} className=" text-blue-500 font-semibold hover:text-blue-700 text-xl">
                                                <FiEdit />
                                            </button>
                                            <button className="text-red-500 font-semibold hover:text-red-700 text-xl" onClick={() => onDelete(course?._id)}>
                                                <FiTrash2 />
                                            </button>
                                        </td>
                                    </tr>
                                )
                            }) : (
                                <tr>
                                    <td colSpan="6" className='text-center py-8 text-slate-400'>
                                        <FiBookOpen className='text-4xl mx-auto mb-2' />
                                        <p>No courses yet. Create your first course!</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </HomeLayout>
    )
}

export default TrainerDashboard
