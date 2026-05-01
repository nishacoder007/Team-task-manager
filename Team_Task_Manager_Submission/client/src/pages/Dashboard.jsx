import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { CheckCircle, Clock, FolderGit2, AlertTriangle, Users } from 'lucide-react';
import { Loader2 } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex items-center">
    <div className={`p-4 rounded-xl ${colorClass} mr-4`}>
      <Icon className="h-6 w-6 text-white" />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const endpoint = isAdmin ? '/dashboard/admin' : '/dashboard/member';

  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard', user?.role],
    queryFn: async () => {
      const res = await api.get(endpoint);
      return res.data.data;
    }
  });

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-sky-500 w-10 h-10" /></div>;
  }

  if (error) {
    return <div className="text-red-500">Failed to load dashboard data</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard Overview</h2>
        <p className="text-slate-500">Here's what's happening with your projects today.</p>
      </div>

      {isAdmin ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Total Projects" value={data.totalProjects} icon={FolderGit2} colorClass="bg-sky-500" />
            <StatCard title="Completed Tasks" value={data.completedTasks} icon={CheckCircle} colorClass="bg-emerald-500" />
            <StatCard title="In Progress Tasks" value={data.inProgressTasks} icon={Clock} colorClass="bg-amber-500" />
            <StatCard title="Overdue Tasks" value={data.overdueTasks} icon={AlertTriangle} colorClass="bg-red-500" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Team Members" value={data.teamMembersCount} icon={Users} colorClass="bg-indigo-500" />
            <StatCard title="Total Tasks" value={data.totalTasks} icon={CheckCircle} colorClass="bg-slate-500" />
            <StatCard title="Active Projects" value={data.activeProjects} icon={FolderGit2} colorClass="bg-blue-500" />
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Assigned Tasks" value={data.assignedTasks} icon={CheckCircle} colorClass="bg-sky-500" />
          <StatCard title="Completed Tasks" value={data.completedAssignedTasks} icon={CheckCircle} colorClass="bg-emerald-500" />
          <StatCard title="Pending Tasks" value={data.pendingAssignedTasks} icon={Clock} colorClass="bg-amber-500" />
          <StatCard title="Overdue Tasks" value={data.overdueAssignedTasks} icon={AlertTriangle} colorClass="bg-red-500" />
        </div>
      )}

      {/* Placeholder for Charts / Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-4 text-slate-800">Recent Tasks</h3>
          <div className="space-y-4">
             {(data.recentTasks || data.recentAssignedTasks)?.length > 0 ? (
               (data.recentTasks || data.recentAssignedTasks).map(task => (
                 <div key={task._id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg border border-slate-100 transition-colors">
                   <div>
                     <p className="font-medium text-slate-800">{task.title}</p>
                     <p className="text-xs text-slate-500">{new Date(task.dueDate).toLocaleDateString()}</p>
                   </div>
                   <span className={`px-2 py-1 rounded-full text-xs font-medium ${task.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : task.status === 'in-progress' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'}`}>
                     {task.status}
                   </span>
                 </div>
               ))
             ) : (
               <p className="text-sm text-slate-500">No recent tasks found.</p>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
