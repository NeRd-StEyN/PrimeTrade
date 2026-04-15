import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { toast } from 'sonner';
import { Plus, Clock, CheckCircle, Circle, Trash2, Edit3, ShieldAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';

const Dashboard = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const { register, handleSubmit, reset, setValue } = useForm();

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/tasks');
            setTasks(data.data.tasks);
        } catch (err) {
            toast.error('Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const openNewTaskModal = () => {
        setEditingTask(null);
        reset();
        setIsModalOpen(true);
    };

    const openEditTaskModal = (task) => {
        setEditingTask(task);
        setValue('title', task.title);
        setValue('description', task.description);
        setValue('status', task.status);
        setValue('priority', task.priority);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingTask(null);
    };

    const saveTask = async (data) => {
        try {
            if (editingTask) {
                await api.patch(`/tasks/${editingTask._id}`, data);
                toast.success('Task updated successfully');
            } else {
                await api.post('/tasks', data);
                toast.success('Task created successfully');
            }
            closeModal();
            fetchTasks();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save task');
        }
    };

    const deleteTask = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        try {
            await api.delete(`/tasks/${id}`);
            toast.success('Task deleted');
            fetchTasks();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete task');
        }
    };

    const StatusIcon = ({ status }) => {
        if (status === 'todo') return <Circle size={16} color="#94a3b8" />;
        if (status === 'in_progress') return <Clock size={16} color="#818cf8" />;
        if (status === 'done') return <CheckCircle size={16} color="#34d399" />;
        return null;
    };

    return (
        <div className="dashboard-layout">
            <Navbar />

            <main className="container page-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }} className="animate-slide-up">
                    <div>
                        <h2>Welcome back, {user?.name}</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Manage your tasks effectively.</p>
                    </div>

                    <button className="btn btn-primary" onClick={openNewTaskModal}>
                        <Plus size={18} /> New Task
                    </button>
                </div>

                {user?.role === 'admin' && (
                    <div className="glass-card" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12, borderLeft: '4px solid var(--secondary)' }}>
                        <ShieldAlert color="var(--secondary)" />
                        <div>
                            <p style={{ fontWeight: 600 }}>Admin View Active</p>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>You are seeing tasks from all users across the system.</p>
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="loader-container">
                        <div className="spinner"></div>
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="glass-card animate-slide-up" style={{ textAlign: 'center', padding: '60px 20px' }}>
                        <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.05)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                            <CheckCircle size={32} color="var(--text-muted)" />
                        </div>
                        <h3>No tasks found</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>You don't have any tasks right now.</p>
                        <button className="btn btn-secondary" onClick={openNewTaskModal}>Create your first task</button>
                    </div>
                ) : (
                    <div className="tasks-grid">
                        {tasks.map((task, idx) => (
                            <div key={task._id} className="glass-card task-card animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                                <div className="task-header">
                                    <h3 className="task-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <StatusIcon status={task.status} /> {task.title}
                                    </h3>
                                    <span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span>
                                </div>

                                <div className="task-body">
                                    {task.description || <span style={{ fontStyle: 'italic', opacity: 0.5 }}>No description provided.</span>}
                                </div>

                                <div className="task-footer">
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        {user?.role === 'admin' && <div>User: {task.owner.name}</div>}
                                        <div>Priority: <span style={{ color: task.priority === 'high' ? 'var(--error)' : task.priority === 'medium' ? 'var(--warning)' : 'var(--success)', textTransform: 'capitalize' }}>{task.priority}</span></div>
                                    </div>

                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <button className="btn btn-secondary" style={{ padding: '6px 12px' }} onClick={() => openEditTaskModal(task)}>
                                            <Edit3 size={14} />
                                        </button>
                                        <button className="btn btn-danger" style={{ padding: '6px 12px' }} onClick={() => deleteTask(task._id)}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Task Modal */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="glass-card modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
                            <button
                                className="btn btn-secondary"
                                style={{ padding: '4px 8px', borderRadius: '50%' }}
                                onClick={closeModal}
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(saveTask)}>
                            <div className="form-group">
                                <label className="form-label">Title</label>
                                <input
                                    {...register('title', { required: true })}
                                    type="text"
                                    className="form-input"
                                    placeholder="Task title"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea
                                    {...register('description')}
                                    className="form-input"
                                    placeholder="Task details..."
                                    rows="3"
                                ></textarea>
                            </div>

                            <div style={{ display: 'flex', gap: 16 }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="form-label">Status</label>
                                    <select {...register('status')} className="form-input">
                                        <option value="todo">To Do</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="done">Done</option>
                                    </select>
                                </div>

                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="form-label">Priority</label>
                                    <select {...register('priority')} className="form-input">
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
                                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{editingTask ? 'Save Changes' : 'Create Task'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
