import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { CheckSquare, Plus, Clock, AlertTriangle, Calendar } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

import TaskForm from '../components/tasks/TaskForm';

const Tasks = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: tasks, isLoading, error, refetch } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const res = await api.get('/tasks');
      return res.data.data;
    }
  });

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      toast.success('Task status updated');
      refetch();
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-sky-500 w-8 h-8" /></div>;
  if (error) return <div className="text-red-500">Failed to load tasks</div>;

  const priorityColors = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    low: 'bg-green-100 text-green-700 border-green-200'
  };

  return (
    <div className="space-y-6">
      <TaskForm isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Tasks</h2>
          <p className="text-slate-500">Manage your to-dos and track progress.</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 font-medium transition-colors"
          >
            <Plus className="w-5 h-5 mr-1" />
            New Task
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Task</th>
                <th className="p-4 font-medium">Project</th>
                <th className="p-4 font-medium hidden md:table-cell">Priority</th>
                <th className="p-4 font-medium hidden sm:table-cell">Due Date</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500">
                    No tasks found.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="font-medium text-slate-900">{task.title}</div>
                      {isAdmin && task.assignedTo && (
                        <div className="text-xs text-slate-500 mt-1">Assigned to: {task.assignedTo.name}</div>
                      )}
                    </td>
                    <td className="p-4 text-sm text-slate-600">{task.project?.title || '-'}</td>
                    <td className="p-4 hidden md:table-cell">
                      <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${priorityColors[task.priority]}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="p-4 hidden sm:table-cell text-sm text-slate-600">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                    </td>
                    <td className="p-4">
                      <select 
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        className={`text-sm rounded-lg border-slate-200 shadow-sm focus:ring-sky-500 focus:border-sky-500 ${
                          task.status === 'todo' ? 'bg-slate-100' : 
                          task.status === 'in-progress' ? 'bg-amber-50' : 'bg-emerald-50'
                        }`}
                        disabled={!isAdmin && task.assignedTo?._id !== user._id}
                      >
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Tasks;
