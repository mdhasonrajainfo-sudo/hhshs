

// ... (imports remain the same)
import React, { useState, useEffect } from 'react';
import { store } from '../services/store';
import { Users, DollarSign, List, CheckCircle, XCircle, Settings, LogOut, Crown, CheckSquare, Plus, Trash2, Bell, MessageCircle, Send, Shield, FileText, Database, Edit3, Mail, Briefcase, Grid, Menu, PlusCircle, Save, PlayCircle, Lock, Headset, ChevronRight, Filter, Link, Video, Instagram, Facebook, Smartphone, Folder, Image, ThumbsUp, Youtube, Music, Layout, Code, Eye, Brain, FolderPlus, MonitorPlay, MousePointer, Moon, Sun, BellRing, Wrench, ExternalLink, X, AlertTriangle, Activity, ToggleLeft, ToggleRight, CreditCard, Gift, Power, Rocket, Hand } from 'lucide-react';
import { Task, WalletType, User, CustomPage, Tool } from '../types';
import { Logo } from '../components/Logo';

interface AdminProps {
  onLogout: () => void;
}

// ... (Icons & Helpers remain the same)

const TikTok = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
);

const UserRequestInfo = ({ userId }: { userId: string }) => {
    const u = store.users.find(x => x.id === userId);
    if(!u) return <span className="text-xs text-red-500 font-bold bg-red-50 px-2 py-1 rounded">User Deleted/Not Found</span>;
    return (
      <div className="flex items-center gap-3 mb-2 p-2 bg-gray-50/80 rounded-lg border border-gray-200/50 hover:bg-white transition shadow-sm">
         <img src={u.profileImage || "https://ui-avatars.com/api/?name=User"} className="w-10 h-10 rounded-full border border-gray-300 object-cover bg-white"/>
         <div>
            <div className="font-bold text-sm text-gray-800 flex items-center gap-2">
                {u.name} 
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${u.accountType==='PREMIUM'?'bg-amber-100 text-amber-700':'bg-gray-200 text-gray-600'}`}>{u.accountType}</span>
            </div>
            <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                {u.whatsapp} | Bal: <span className="font-bold text-emerald-600">{u.balanceMain}</span> | Free: <span className="font-bold text-blue-600">{u.balanceFree}</span>
            </div>
         </div>
      </div>
    );
};

const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => (
    <div className="fixed top-5 right-5 bg-slate-800 text-white px-6 py-4 rounded-lg shadow-2xl z-[100] animate-in slide-in-from-right flex items-center gap-4 border border-slate-700 min-w-[300px]">
        <div className="bg-emerald-500 p-1 rounded-full"><CheckCircle size={18} className="text-white"/></div>
        <div className="flex-1">
            <h4 className="font-bold text-sm">Success</h4>
            <p className="text-xs text-gray-300">{message}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={18}/></button>
    </div>
);

// --- MAIN COMPONENT ---

export const AdminPanel: React.FC<AdminProps> = ({ onLogout }) => {
  const [view, setView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refresh, setRefresh] = useState(0); 
  const [darkMode, setDarkMode] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  
  // Realtime Sync
  useEffect(() => {
     const unsubscribe = store.subscribe(() => {
        setRefresh(r => r + 1);
     });
     return () => unsubscribe();
  }, []);

  const saveAndNotify = (message: string = "Operation Successful!") => {
      store.save(); // Ensure persistence
      setRefresh(r => r + 1);
      setToastMsg(message);
      setTimeout(() => setToastMsg(''), 3000);
  };

  const extractEmbedUrl = (url: string) => {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      if (match && match[2].length === 11) return `https://www.youtube.com/embed/${match[2]}`;
      return url; 
  };

  const notifyUser = (userId: string, title: string, message: string) => {
      store.notifications.push({
          id: Date.now().toString(), title, message, type: 'TEXT', targetUserId: userId, date: new Date().toISOString(), readBy: []
      });
  };

  // Styles
  const cardStyle = `p-6 rounded-xl shadow-sm border transition hover:shadow-md ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-white border-gray-100 text-gray-900'}`;
  const inputStyle = `w-full border p-3 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-medium transition ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-gray-50 border-gray-200 text-gray-900'}`;
  const labelStyle = `text-xs font-bold uppercase mb-1 block tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'}`;
  const headingStyle = `font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`;
  const textStyle = darkMode ? 'text-gray-300' : 'text-gray-700';

  // --- SUB-COMPONENTS (VIEWS) ---

  // 1. DASHBOARD
  const Dashboard = () => {
    const pendingGmail = store.socialSells.filter(s => s.type === 'GMAIL' && s.status === 'PENDING').length;
    const pendingFB = store.socialSells.filter(s => s.type === 'FACEBOOK' && s.status === 'PENDING').length;
    const pendingTikTok = store.socialSells.filter(s => s.type === 'TIKTOK' && s.status === 'PENDING').length;
    const pendingPrem = store.premiumRequests.filter(r => r.status === 'PENDING').length;
    const pendingTask = store.submissions.filter(s => s.status === 'PENDING').length;
    const pendingWithdraw = store.withdrawals.filter(w => w.status === 'PENDING').length;
    const pendingJobWithdraw = store.jobWithdrawRequests.filter(r => r.status === 'PENDING').length;

    const Stat = ({ title, count, color, icon: Icon }: any) => (
       <div className={`${cardStyle} flex items-center justify-between group cursor-pointer hover:-translate-y-1`}>
          <div>
             <p className={`text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{title}</p>
             <h3 className={`text-3xl font-extrabold mt-1 ${color}`}>{count}</h3>
          </div>
          <div className={`p-4 rounded-full ${color.replace('text-', 'bg-').replace('600', '100').replace('500', '100').replace('black', 'gray-200')} group-hover:scale-110 transition`}>
             <Icon size={24} className={color}/>
          </div>
       </div>
    );

    return (
       <div className="space-y-6">
          <h2 className={`text-2xl font-bold ${headingStyle}`}>Admin Dashboard</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <Stat title="Total Users" count={store.users.length} color="text-emerald-600" icon={Users}/>
             <Stat title="Pending Premium" count={pendingPrem} color="text-amber-500" icon={Crown}/>
             <Stat title="Pending Withdraw" count={pendingWithdraw} color="text-red-500" icon={DollarSign}/>
             <Stat title="Job Transfers" count={pendingJobWithdraw} color="text-purple-500" icon={Briefcase}/>
             <Stat title="Pending Tasks" count={pendingTask} color="text-blue-500" icon={CheckSquare}/>
             <Stat title="Gmail Pending" count={pendingGmail} color="text-pink-600" icon={Mail}/>
             <Stat title="FB Pending" count={pendingFB} color="text-blue-600" icon={Facebook}/>
             <Stat title="TikTok Pending" count={pendingTikTok} color="text-black" icon={TikTok}/>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
              <div className={cardStyle}>
                  <h3 className={`font-bold mb-4 flex items-center gap-2 ${headingStyle}`}><Settings size={20}/> Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                      <button onClick={()=>setView('settings')} className="bg-slate-100 p-3 rounded-lg text-slate-700 font-bold hover:bg-slate-200 text-sm border">Global Settings</button>
                      <button onClick={()=>setView('notifications')} className="bg-slate-100 p-3 rounded-lg text-slate-700 font-bold hover:bg-slate-200 text-sm border">Send Notification</button>
                      <button onClick={()=>setView('users')} className="bg-slate-100 p-3 rounded-lg text-slate-700 font-bold hover:bg-slate-200 text-sm border">Manage Users</button>
                      <button onClick={()=>setView('withdraw')} className="bg-slate-100 p-3 rounded-lg text-slate-700 font-bold hover:bg-slate-200 text-sm border">Process Withdrawals</button>
                  </div>
              </div>
              <div className={cardStyle}>
                  <h3 className={`font-bold mb-4 flex items-center gap-2 ${headingStyle}`}><Activity size={20}/> System Health</h3>
                  <div className="space-y-2">
                      <div className="flex justify-between text-sm border-b pb-2"><span>Database Status</span> <span className="text-emerald-500 font-bold">Connected</span></div>
                      <div className="flex justify-between text-sm border-b pb-2"><span>Total Tasks</span> <span className="font-bold">{store.tasks.length}</span></div>
                      <div className="flex justify-between text-sm border-b pb-2"><span>Total Payouts</span> <span className="font-bold text-red-500">{store.withdrawals.filter(w=>w.status==='APPROVED').reduce((a,b)=>a+b.amount,0)} Tk</span></div>
                  </div>
              </div>
          </div>
       </div>
    );
  };

  // 2. USER MANAGER
  const UserManagement = () => {
     const [term, setTerm] = useState('');
     const [editor, setEditor] = useState<User | null>(null);
     const [editForm, setEditForm] = useState<any>({});

     useEffect(() => { if(editor) setEditForm({...editor}); }, [editor]);

     const list = store.users.filter(u => 
        u.name.toLowerCase().includes(term.toLowerCase()) || 
        u.whatsapp.includes(term) ||
        u.referralCode.includes(term)
     );

     const saveUser = async () => {
        if(editor) {
           const updatedUser = { 
               ...editForm,
               balanceMain: Number(editForm.balanceMain),
               balanceFree: Number(editForm.balanceFree)
           };
           await store.updateUser(updatedUser); 
           saveAndNotify(`User Updated!`);
           setEditor(null); 
        }
     };

     const toggleBlock = async (u: User) => {
         const newStatus = u.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
         await store.updateUser({ ...u, status: newStatus });
         saveAndNotify(`User ${newStatus}`);
     };

     return (
        <div className="space-y-6">
           <h3 className={`text-xl font-bold ${headingStyle}`}>User Database ({store.users.length})</h3>
           <input className={inputStyle} placeholder="Search by Name, Phone or Ref Code..." value={term} onChange={e=>setTerm(e.target.value)} />

           {editor && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4 backdrop-blur-sm">
                 <div className={`p-6 rounded-2xl w-full max-w-lg shadow-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
                    <h3 className={`text-lg font-bold mb-4 ${headingStyle}`}>Edit User: {editor.name}</h3>
                    <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                       <div className="flex justify-center"><img src={editForm.profileImage} className="w-20 h-20 rounded-full border-2 border-emerald-500"/></div>
                       <div><label className={labelStyle}>Full Name</label><input className={inputStyle} value={editForm.name} onChange={e=>setEditForm({...editForm, name:e.target.value})}/></div>
                       <div><label className={labelStyle}>Password</label><input className={inputStyle} value={editForm.password} onChange={e=>setEditForm({...editForm, password:e.target.value})}/></div>
                       <div className="grid grid-cols-2 gap-3">
                          <div><label className={labelStyle + " text-emerald-500"}>Main Wallet</label><input type="number" className={inputStyle} value={editForm.balanceMain} onChange={e=>setEditForm({...editForm, balanceMain: e.target.value})}/></div>
                          <div><label className={labelStyle + " text-blue-500"}>Free Wallet</label><input type="number" className={inputStyle} value={editForm.balanceFree} onChange={e=>setEditForm({...editForm, balanceFree: e.target.value})}/></div>
                       </div>
                       <div><label className={labelStyle}>Status</label><select className={inputStyle} value={editForm.status} onChange={e=>setEditForm({...editForm, status: e.target.value as any})}><option value="ACTIVE">Active</option><option value="BLOCKED">Blocked</option></select></div>
                       <div><label className={labelStyle}>Account Type</label><select className={inputStyle} value={editForm.accountType} onChange={e=>setEditForm({...editForm, accountType: e.target.value as any})}><option value="FREE">Free</option><option value="PREMIUM">Premium</option></select></div>
                       <div><label className={labelStyle}>Pending Prem Quizzes</label><input className={inputStyle} type="number" value={editForm.pendingPremiumQuizzes} onChange={e=>setEditForm({...editForm, pendingPremiumQuizzes:Number(e.target.value)})}/></div>
                    </div>
                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                       <button onClick={saveUser} className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-bold hover:bg-emerald-700">Save Changes</button>
                       <button onClick={()=>setEditor(null)} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-bold hover:bg-gray-300">Cancel</button>
                    </div>
                 </div>
              </div>
           )}

           <div className="space-y-3">
               {list.slice(0, 50).map(u => (
                   <div key={u.id} className={`${cardStyle} flex flex-col md:flex-row justify-between items-center py-4 gap-4`}>
                       <div className="flex items-center gap-4 w-full md:w-auto">
                           <img src={u.profileImage || "https://ui-avatars.com/api/?name=User"} className="w-12 h-12 rounded-full border border-gray-200 object-cover"/>
                           <div>
                               <h4 className={`font-bold ${headingStyle}`}>{u.name} <span className="text-xs font-normal opacity-70">({u.accountType})</span></h4>
                               <p className={`text-xs font-mono opacity-80`}>{u.whatsapp}</p>
                               <div className="flex gap-3 mt-1 text-[10px] font-bold">
                                   <span className="text-emerald-600">Main: {u.balanceMain}</span>
                                   <span className="text-blue-600">Free: {u.balanceFree}</span>
                               </div>
                           </div>
                       </div>
                       <div className="flex gap-2 w-full md:w-auto justify-end">
                           <button onClick={()=>toggleBlock(u)} className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 ${u.status === 'ACTIVE' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                               {u.status === 'ACTIVE' ? <Lock size={16}/> : <CheckCircle size={16}/>} {u.status === 'ACTIVE' ? 'Block' : 'Unblock'}
                           </button>
                           <button onClick={()=>setEditor({...u})} className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold hover:bg-blue-100 flex items-center gap-2"><Edit3 size={16}/> Edit</button>
                       </div>
                   </div>
               ))}
               {list.length === 0 && <p className="text-center text-gray-400 py-10">No users found.</p>}
           </div>
        </div>
     );
  };

  // 3. TASK MANAGER (UPDATED SETTINGS)
  const TaskManager = () => {
     const [tab, setTab] = useState<'LIST'|'SUBMISSIONS'|'SETTINGS'>('LIST');
     const [taskForm, setTaskForm] = useState({ id: '', title: '', description: '', amount: '', image: '', type: 'FREE', link: '' });
     const [isEditing, setIsEditing] = useState(false);
     const [taskLimits, setTaskLimits] = useState({ 
         free: store.settings.planLimits.freeDailyTaskLimit, 
         prem: store.settings.planLimits.premiumDailyTaskLimit,
         isFreeEnabled: store.settings.planLimits.isFreeTasksEnabled ?? true,
         isPremEnabled: store.settings.planLimits.isPremiumTasksEnabled ?? true
     });

     const saveTask = async () => {
        const taskData = { 
            id: isEditing ? taskForm.id : Date.now().toString(),
            title: taskForm.title, 
            description: taskForm.description,
            amount: Number(taskForm.amount) || 0, 
            image: taskForm.image || 'https://placehold.co/100', 
            type: taskForm.type as any, 
            link: taskForm.link, 
            totalSlots: 1000, filledSlots: 0 
        };

        if(isEditing) {
            const idx = store.tasks.findIndex(t => t.id === taskData.id);
            if(idx >= 0) {
                store.tasks[idx] = taskData as Task;
                await store.save(); 
                saveAndNotify("Task Updated!");
            }
        } else {
            await store.addTask(taskData as Task);
            saveAndNotify("New Task Added!");
        }
        setTaskForm({ id: '', title: '', description: '', amount: '', image: '', type: 'FREE', link: '' });
        setIsEditing(false);
     };

     const handleSub = async (id: string, action: 'APPROVED'|'REJECTED') => {
        const sub = store.submissions.find(s => s.id === id);
        if(!sub) return;
        await store.updateSubmission(id, { status: action });
        if(action === 'APPROVED') {
            const u = store.users.find(x => x.id === sub.userId);
            if(u) {
                const updatedUser = { ...u, balanceFree: u.balanceFree + sub.amount }; 
                await store.updateUser(updatedUser);
            }
        }
        saveAndNotify(`Task ${action}`);
     };

     const saveTaskSettings = async () => {
         const newSettings = { 
             ...store.settings, 
             planLimits: { 
                 ...store.settings.planLimits, 
                 freeDailyTaskLimit: Number(taskLimits.free), 
                 premiumDailyTaskLimit: Number(taskLimits.prem),
                 isFreeTasksEnabled: taskLimits.isFreeEnabled,
                 isPremiumTasksEnabled: taskLimits.isPremEnabled
             } 
         };
         await store.updateSettings(newSettings);
         saveAndNotify("Task Settings Saved!");
     };

     return (
        <div className="space-y-6">
           <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 pb-2 overflow-x-auto">
              {['LIST', 'SUBMISSIONS', 'SETTINGS'].map(t => (
                  <button key={t} onClick={()=>setTab(t as any)} className={`px-4 py-2 rounded-lg font-bold text-sm whitespace-nowrap ${tab===t?'bg-emerald-600 text-white':'text-gray-500 hover:bg-gray-100'}`}>
                      {t === 'LIST' ? 'Task List & Add' : t === 'SUBMISSIONS' ? 'Submissions' : 'Task Settings'}
                  </button>
              ))}
           </div>

           {tab === 'LIST' && (
              <div className="space-y-6">
                 <div className={cardStyle}>
                    <h4 className={`font-bold mb-4 flex items-center gap-2 ${headingStyle}`}><PlusCircle size={20}/> {isEditing ? 'Edit Task' : 'Add New Task'}</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                       <div><label className={labelStyle}>Task Title</label><input className={inputStyle} value={taskForm.title} onChange={e=>setTaskForm({...taskForm, title:e.target.value})}/></div>
                       <div><label className={labelStyle}>Amount (Tk)</label><input className={inputStyle} type="number" value={taskForm.amount} onChange={e=>setTaskForm({...taskForm, amount:e.target.value})}/></div>
                       <div><label className={labelStyle}>Type</label><select className={inputStyle} value={taskForm.type} onChange={e=>setTaskForm({...taskForm, type:e.target.value}) as any}><option value="FREE">Free Task</option><option value="PAID">Premium Task</option></select></div>
                       <div><label className={labelStyle}>Image URL</label><input className={inputStyle} value={taskForm.image} onChange={e=>setTaskForm({...taskForm, image:e.target.value})}/></div>
                       <div className="md:col-span-2"><label className={labelStyle}>Work Link (YouTube/Web)</label><input className={inputStyle} value={taskForm.link} onChange={e=>setTaskForm({...taskForm, link:e.target.value})}/></div>
                       <div className="md:col-span-2"><label className={labelStyle}>Description/Instruction</label><textarea className={inputStyle + " h-20"} value={taskForm.description} onChange={e=>setTaskForm({...taskForm, description:e.target.value})}/></div>
                    </div>
                    <div className="flex gap-2 mt-4">
                        <button onClick={saveTask} className="flex-1 bg-emerald-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-emerald-700">{isEditing ? 'Update Task' : 'Publish Task'}</button>
                        {isEditing && <button onClick={()=>{setIsEditing(false); setTaskForm({ id: '', title: '', description: '', amount: '', image: '', type: 'FREE', link: '' })}} className="bg-gray-400 text-white px-6 py-3 rounded-lg font-bold">Cancel</button>}
                    </div>
                 </div>
                 
                 <div className="grid gap-3">
                    {store.tasks.map(t => (
                       <div key={t.id} className={cardStyle + " flex justify-between items-center"}>
                          <div className="flex items-center gap-4">
                              <img src={t.image} className="w-12 h-12 rounded-lg bg-gray-100 object-cover border"/>
                              <div>
                                  <h4 className={`font-bold ${headingStyle}`}>{t.title}</h4>
                                  <div className="flex gap-2 mt-1">
                                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${t.type==='PAID'?'bg-amber-100 text-amber-700':'bg-blue-100 text-blue-700'}`}>{t.type}</span>
                                      <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded font-bold">{t.amount} Tk</span>
                                  </div>
                              </div>
                          </div>
                          <div className="flex gap-2">
                              <button onClick={()=>{ setTaskForm({ id: t.id, title: t.title, description: t.description, amount: t.amount.toString(), image: t.image, type: t.type, link: t.link || '' }); setIsEditing(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="bg-blue-50 text-blue-600 p-2 rounded hover:bg-blue-100"><Edit3 size={18}/></button>
                              <button onClick={()=>{ if(window.confirm("Delete Task?")) { store.deleteTask(t.id); saveAndNotify("Deleted"); } }} className="bg-red-50 text-red-600 p-2 rounded hover:bg-red-100"><Trash2 size={18}/></button>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           )}

           {tab === 'SUBMISSIONS' && (
              <div className="space-y-4">
                 {store.submissions.filter(s=>s.status==='PENDING').map(s => (
                    <div key={s.id} className={cardStyle}>
                       <UserRequestInfo userId={s.userId} />
                       <div className="flex justify-between mt-3 border-t pt-3 border-gray-100">
                          <div>
                              <h4 className={`font-bold text-sm ${headingStyle}`}>Task: {s.taskTitle}</h4>
                              <p className="font-bold text-emerald-600 text-xs">Reward: {s.amount} Tk</p>
                          </div>
                          <div className="text-right text-[10px] text-gray-400">{new Date(s.submittedAt).toLocaleDateString()}</p>
                       </div>
                       <div className="bg-slate-50 p-3 rounded-lg text-xs mt-3 border border-slate-100 text-slate-700">
                           <p className="font-bold mb-1">Proof:</p>
                           <p className="mb-2 whitespace-pre-wrap">{s.proofText}</p>
                           {s.screenshotLink && <a href={s.screenshotLink} target="_blank" className="text-blue-500 hover:underline flex items-center gap-1"><Link size={12}/> View Screenshot</a>}
                       </div>
                       <div className="flex gap-3 mt-4">
                          <button onClick={()=>handleSub(s.id, 'APPROVED')} className="flex-1 bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-700">Approve & Pay</button>
                          <button onClick={()=>handleSub(s.id, 'REJECTED')} className="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-red-600">Reject</button>
                       </div>
                    </div>
                 ))}
                 {store.submissions.filter(s=>s.status==='PENDING').length === 0 && <div className="text-center py-10 text-gray-400"><CheckSquare size={48} className="mx-auto mb-2 opacity-20"/> No pending submissions.</div>}
              </div>
           )}

           {tab === 'SETTINGS' && (
               <div className={cardStyle}>
                   <h4 className={`font-bold mb-4 flex items-center gap-2 ${headingStyle}`}><Settings size={20}/> Task Module Settings</h4>
                   <div className="space-y-6">
                       <div className="grid md:grid-cols-2 gap-6">
                           <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                               <h5 className="font-bold text-blue-700 mb-2">Free User Tasks</h5>
                               <label className={labelStyle}>Daily Limit</label>
                               <input type="number" className={inputStyle} value={taskLimits.free} onChange={e=>setTaskLimits({...taskLimits, free: Number(e.target.value)})}/>
                               <div className="flex items-center gap-2 mt-3">
                                   <input type="checkbox" className="w-5 h-5 accent-blue-600" checked={taskLimits.isFreeEnabled} onChange={e=>setTaskLimits({...taskLimits, isFreeEnabled: e.target.checked})}/>
                                   <span className="text-sm font-bold text-gray-700">Enable Free Tasks</span>
                               </div>
                           </div>
                           <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                               <h5 className="font-bold text-amber-700 mb-2">Premium User Tasks</h5>
                               <label className={labelStyle}>Daily Limit</label>
                               <input type="number" className={inputStyle} value={taskLimits.prem} onChange={e=>setTaskLimits({...taskLimits, prem: Number(e.target.value)})}/>
                               <div className="flex items-center gap-2 mt-3">
                                   <input type="checkbox" className="w-5 h-5 accent-amber-600" checked={taskLimits.isPremEnabled} onChange={e=>setTaskLimits({...taskLimits, isPremEnabled: e.target.checked})}/>
                                   <span className="text-sm font-bold text-gray-700">Enable Premium Tasks</span>
                               </div>
                           </div>
                       </div>
                   </div>
                   <button onClick={saveTaskSettings} className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold mt-6 shadow-lg">Save Task Settings</button>
               </div>
           )}
        </div>
     );
  };

  // 4. SOCIAL MANAGER
  const SocialManager = () => {
     // ... (Existing Social Manager code - no changes requested, kept same logic) ...
     const [tab, setTab] = useState<'REQUESTS' | 'SETTINGS'>('REQUESTS');
     const [filter, setFilter] = useState('ALL');
     const [localConfig, setLocalConfig] = useState(store.settings.socialSellConfig);

     const saveConfig = async () => {
         const newSettings = { ...store.settings, socialSellConfig: localConfig };
         await store.updateSettings(newSettings);
         saveAndNotify("Social Settings Saved!");
     };

     const handleAction = async (id: string, action: 'APPROVED' | 'REJECTED') => {
         const req = store.socialSells.find(s => s.id === id);
         if(!req) return;
         await store.updateSocialSell(id, action);
         if(action === 'APPROVED') {
             const u = store.users.find(x => x.id === req.userId);
             if(u) {
                 const updatedUser = { ...u, balanceFree: u.balanceFree + req.rate };
                 await store.updateUser(updatedUser);
                 notifyUser(u.id, "Work Approved", `${req.type} selling approved. ${req.rate} Tk added.`);
             }
         }
         saveAndNotify("Action Taken!");
     };

     const requests = store.socialSells.filter(s => s.status === 'PENDING' && (filter === 'ALL' || s.type === filter));

     return (
        <div className="space-y-6">
           <div className="flex gap-2 border-b pb-2">
              <button onClick={()=>setTab('REQUESTS')} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab==='REQUESTS'?'bg-emerald-600 text-white':'text-gray-500 hover:bg-gray-100'}`}>Work Requests</button>
              <button onClick={()=>setTab('SETTINGS')} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab==='SETTINGS'?'bg-emerald-600 text-white':'text-gray-500 hover:bg-gray-100'}`}>Rate & Config</button>
           </div>

           {tab === 'REQUESTS' && (
              <>
                 <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                    {['ALL', 'GMAIL', 'FACEBOOK', 'INSTAGRAM', 'TIKTOK'].map(f => <button key={f} onClick={()=>setFilter(f)} className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${filter===f?'bg-slate-800 text-white':'bg-slate-100 text-slate-600'}`}>{f}</button>)}
                 </div>
                 <div className="grid gap-4">
                    {requests.map(r => (
                       <div key={r.id} className={cardStyle}>
                          <div className="flex justify-between items-start">
                             <div>
                                <UserRequestInfo userId={r.userId}/>
                                <div className="mt-2 flex items-center gap-2">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded text-white ${r.type==='GMAIL'?'bg-red-500':r.type==='FACEBOOK'?'bg-blue-600':r.type==='INSTAGRAM'?'bg-pink-600':'bg-black'}`}>{r.type}</span>
                                    <span className="text-xs font-bold text-emerald-600">Rate: {r.rate} Tk</span>
                                </div>
                                <div className="text-xs bg-slate-50 p-3 rounded-lg mt-2 border border-slate-200 select-all cursor-pointer font-mono text-slate-800" onClick={()=>navigator.clipboard.writeText(`${r.accountIdentifier}|${r.password}`)}>
                                   <p>ID: {r.accountIdentifier}</p>
                                   <p>Pass: {r.password}</p>
                                   {r.uid && <p>UID: {r.uid}</p>}
                                   {r.twoFactorCode && <p>2FA: {r.twoFactorCode}</p>}
                                </div>
                             </div>
                             <div className="flex flex-col gap-2">
                                <button onClick={()=>handleAction(r.id, 'APPROVED')} className="bg-emerald-100 text-emerald-700 px-3 py-2 rounded-lg text-xs font-bold hover:bg-emerald-200">Approve</button>
                                <button onClick={()=>handleAction(r.id, 'REJECTED')} className="bg-red-100 text-red-700 px-3 py-2 rounded-lg text-xs font-bold hover:bg-red-200">Reject</button>
                             </div>
                          </div>
                       </div>
                    ))}
                    {requests.length === 0 && <p className="text-center text-gray-400 py-10">No pending {filter !== 'ALL' ? filter : ''} requests.</p>}
                 </div>
              </>
           )}

           {tab === 'SETTINGS' && (
              <div className="grid md:grid-cols-2 gap-4">
                 {['gmail', 'fb', 'insta', 'tiktok'].map(key => {
                    const label = key === 'gmail' ? 'Gmail' : key === 'fb' ? 'Facebook' : key === 'insta' ? 'Instagram' : 'TikTok';
                    const rateKey = `${key}Rate` as keyof typeof localConfig;
                    const switchKey = `is${label.charAt(0).toUpperCase() + label.slice(1).replace('ikTok', 'Tiktok')}On` as keyof typeof localConfig;
                    return (
                       <div key={key} className={cardStyle}>
                          <h4 className={`font-bold mb-3 flex items-center gap-2 ${headingStyle}`}>{label} Config</h4>
                          <div className="mb-2"><label className={labelStyle}>Rate (Tk)</label><input type="text" className={inputStyle} value={localConfig[rateKey] as number} onChange={e=>{ setLocalConfig({...localConfig, [rateKey]: Number(e.target.value) || 0}) }}/></div>
                          <div className="flex items-center gap-2 mt-3 p-2 bg-gray-50 rounded border">
                             <input type="checkbox" className="w-5 h-5 accent-emerald-600" checked={(localConfig as any)[switchKey] || false} onChange={e=>{ setLocalConfig({...localConfig, [switchKey]: e.target.checked}) }}/>
                             <span className={`text-sm font-bold ${textStyle}`}>Enable {label} Work</span>
                          </div>
                       </div>
                    )
                 })}
                 <button onClick={saveConfig} className="col-span-2 w-full bg-emerald-600 text-white py-3 rounded-lg font-bold shadow-lg hover:bg-emerald-700">Save Rates & Config</button>
              </div>
           )}
        </div>
     );
  };

  // 5. WITHDRAW MANAGER (FIXED BLACK SCREEN & UPDATED SETTINGS)
  const WithdrawManager = () => {
     const [tab, setTab] = useState<'REQUESTS' | 'SETTINGS'>('REQUESTS');
     const list = store.withdrawals.filter(w => w.status === 'PENDING');
     
     // Initialize safely with defaults to prevent crash
     const [rules, setRules] = useState({
         FREE: { minWithdraw: 50, feePercent: 0, enabled: true, ...store.settings.withdrawRules?.FREE },
         MAIN: { minWithdraw: 100, feePercent: 0, enabled: true, ...store.settings.withdrawRules?.MAIN }
     });
     
     const [limits, setLimits] = useState({
         freeMaxWithdraw: 500,
         premiumMaxWithdraw: 10000,
         freeWithdrawFrequency: 1, // Default 1 time
         isFreeWithdrawEnabled: true,
         isMainWithdrawEnabled: true,
         ...store.settings.planLimits 
     });

     const saveWConfig = async () => {
         const newSettings = { ...store.settings, withdrawRules: rules, planLimits: limits };
         await store.updateSettings(newSettings);
         saveAndNotify("Withdraw Rules Saved!");
     };
     
     const handleW = async (id: string, action: 'APPROVED'|'REJECTED') => {
        const w = store.withdrawals.find(x=>x.id===id);
        if(!w) return;
        await store.updateWithdrawal(id, action);
        if(action === 'REJECTED') {
            const u = store.users.find(u=>u.id===w.userId);
            if(u) {
                const updatedUser = { ...u };
                if(w.walletType === 'FREE') updatedUser.balanceFree += w.amount;
                else updatedUser.balanceMain += w.amount;
                await store.updateUser(updatedUser);
            }
        }
        notifyUser(w.userId, `Withdraw ${action}`, action === 'APPROVED' ? `Payment of ${w.amount} Tk sent.` : `Withdrawal rejected & refunded.`);
        saveAndNotify(`Withdraw ${action}`);
     };

     return (
        <div className="space-y-6">
           <div className="flex gap-2 border-b pb-2">
              <button onClick={()=>setTab('REQUESTS')} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab==='REQUESTS'?'bg-emerald-600 text-white':'text-gray-500 hover:bg-gray-100'}`}>Pending Requests</button>
              <button onClick={()=>setTab('SETTINGS')} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab==='SETTINGS'?'bg-emerald-600 text-white':'text-gray-500 hover:bg-gray-100'}`}>Rules & Limits</button>
           </div>

           {tab === 'REQUESTS' && (
               <div className="space-y-4">
               {list.map(w => (
                  <div key={w.id} className={cardStyle}>
                     <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                           <UserRequestInfo userId={w.userId} />
                           <div className="mt-2 text-sm text-gray-700 bg-gray-50 p-2 rounded border border-gray-200">
                               <span className="font-bold text-purple-600">{w.paymentMethod.toUpperCase()}</span> number: <span className="font-mono font-bold text-lg select-all">{w.paymentNumber}</span>
                           </div>
                           <p className="text-xs font-bold text-emerald-600 mt-2 bg-emerald-50 px-2 py-1 rounded w-fit">Amount: {w.amount} Tk (Fee: {w.fee})</p>
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                           <button onClick={()=>handleW(w.id, 'APPROVED')} className="flex-1 md:flex-none bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-emerald-600">Approve</button>
                           <button onClick={()=>handleW(w.id, 'REJECTED')} className="flex-1 md:flex-none bg-red-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-600">Reject</button>
                        </div>
                     </div>
                  </div>
               ))}
               {list.length === 0 && <div className="text-center py-12 text-gray-400"><DollarSign size={48} className="mx-auto mb-2 opacity-20"/> All caught up! No pending withdrawals.</div>}
               </div>
           )}

           {tab === 'SETTINGS' && (
               <div className="grid md:grid-cols-2 gap-6">
                   <div className={cardStyle}>
                       <h4 className={`font-bold mb-4 flex items-center gap-2 text-emerald-600`}>Free Wallet Rules</h4>
                       <div className="space-y-3">
                           <div><label className={labelStyle}>Min Withdraw Amount</label><input type="number" className={inputStyle} value={rules.FREE.minWithdraw} onChange={e=>setRules({...rules, FREE: {...rules.FREE, minWithdraw: Number(e.target.value)}})}/></div>
                           <div><label className={labelStyle}>Max Withdraw Limit</label><input type="number" className={inputStyle} value={limits.freeMaxWithdraw} onChange={e=>setLimits({...limits, freeMaxWithdraw: Number(e.target.value)})}/></div>
                           <div>
                               <label className={labelStyle}>Withdraw Frequency Limit (Times)</label>
                               <input type="number" className={inputStyle} value={limits.freeWithdrawFrequency} onChange={e=>setLimits({...limits, freeWithdrawFrequency: Number(e.target.value)})}/>
                               <p className="text-[10px] text-gray-500 mt-1">If set to 1, Free Users can only withdraw 1 time, then forced to Premium.</p>
                           </div>
                           <div className="flex items-center gap-2 mt-2"><input type="checkbox" checked={limits.isFreeWithdrawEnabled} onChange={e=>setLimits({...limits, isFreeWithdrawEnabled: e.target.checked})} className="w-4 h-4"/> <span className="text-sm font-bold">Enable Withdraw</span></div>
                       </div>
                   </div>
                   <div className={cardStyle}>
                       <h4 className={`font-bold mb-4 flex items-center gap-2 text-amber-600`}>Premium Wallet Rules</h4>
                       <div className="space-y-3">
                           <div><label className={labelStyle}>Min Withdraw Amount</label><input type="number" className={inputStyle} value={rules.MAIN.minWithdraw} onChange={e=>setRules({...rules, MAIN: {...rules.MAIN, minWithdraw: Number(e.target.value)}})}/></div>
                           <div><label className={labelStyle}>Max Withdraw Limit</label><input type="number" className={inputStyle} value={limits.premiumMaxWithdraw} onChange={e=>setLimits({...limits, premiumMaxWithdraw: Number(e.target.value)})}/></div>
                           <div className="flex items-center gap-2 mt-2"><input type="checkbox" checked={limits.isMainWithdrawEnabled} onChange={e=>setLimits({...limits, isMainWithdrawEnabled: e.target.checked})} className="w-4 h-4"/> <span className="text-sm font-bold">Enable Withdraw</span></div>
                       </div>
                   </div>
                   <button onClick={saveWConfig} className="col-span-2 w-full bg-emerald-600 text-white py-3 rounded-lg font-bold shadow-lg hover:bg-emerald-700">Save Withdrawal Settings</button>
               </div>
           )}
        </div>
     );
  };

  // 6. JOB WITHDRAW MANAGER (UPDATED SETTINGS)
  const JobWithdrawManager = () => {
      const [tab, setTab] = useState<'REQUESTS'|'SETTINGS'>('REQUESTS');
      const [approvalState, setApprovalState] = useState<{id: string, amount: string} | null>(null);
      const reqs = store.jobWithdrawRequests.filter(r => r.status === 'PENDING');
      
      const [newMethod, setNewMethod] = useState({ title: '', min: '', description: '', walletLabel: '', isActive: true });

      const handleApprove = async () => {
          if(!approvalState) return;
          const { id, amount } = approvalState;
          const r = store.jobWithdrawRequests.find(x=>x.id===id);
          if(!r) return;

          const finalAmount = Number(amount);
          if(isNaN(finalAmount) || finalAmount <= 0) return alert("Please enter valid amount");

          await store.updateJobWithdraw(id, 'APPROVED');
          const u = store.users.find(x=>x.id===r.userId);
          if(u) {
              const updatedUser = { ...u, balanceMain: u.balanceMain + finalAmount };
              await store.updateUser(updatedUser);
              notifyUser(u.id, "Job Transfer Approved", `${finalAmount} Tk added to Main Wallet.`);
          }
          saveAndNotify("Approved & Balance Added!");
          setApprovalState(null);
      };

      const handleReject = async (id: string) => {
          const r = store.jobWithdrawRequests.find(x=>x.id===id);
          if(!r) return;
          await store.updateJobWithdraw(id, 'REJECTED');
          notifyUser(r.userId, "Job Transfer Rejected", "Invalid proof or info.");
          saveAndNotify("Rejected");
      };

      return (
         <div className="space-y-6">
            <div className="flex gap-2 border-b pb-2">
                <button onClick={()=>setTab('REQUESTS')} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab==='REQUESTS'?'bg-emerald-600 text-white':'text-gray-500 hover:bg-gray-100'}`}>Pending Transfers</button>
                <button onClick={()=>setTab('SETTINGS')} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab==='SETTINGS'?'bg-emerald-600 text-white':'text-gray-500 hover:bg-gray-100'}`}>Methods & Settings</button>
            </div>
            
            {tab === 'REQUESTS' && (
                <>
                {approvalState && (
                    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
                        <div className="bg-white p-6 rounded-xl w-full max-w-sm shadow-2xl animate-in zoom-in duration-200">
                            <h3 className="font-bold text-lg mb-2 text-gray-800">Approve Transfer</h3>
                            <p className="text-xs text-gray-500 mb-4">
                                User requested: <span className="font-bold text-emerald-600">{store.jobWithdrawRequests.find(r=>r.id===approvalState.id)?.amountCoins}</span> (Coins/USD).<br/>
                                Enter the BDT amount to add to their wallet.
                            </p>
                            <input autoFocus type="number" className={inputStyle} placeholder="Amount in BDT" value={approvalState.amount} onChange={e=>setApprovalState({...approvalState, amount: e.target.value})}/>
                            <div className="flex gap-2 mt-4">
                                <button onClick={handleApprove} className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-bold">Confirm</button>
                                <button onClick={()=>setApprovalState(null)} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-bold">Cancel</button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="space-y-4">
                    {reqs.map(r => (
                        <div key={r.id} className={cardStyle + " border-l-4 border-l-blue-500"}>
                        <div className="flex justify-between mb-2">
                            <UserRequestInfo userId={r.userId} />
                            <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full h-fit font-bold">{r.jobMethodName}</span>
                        </div>
                        <div className="flex gap-4 text-sm text-gray-700 bg-gray-50 p-3 rounded mb-3">
                            <div><strong>Wallet:</strong> {r.walletNumber}</div>
                            <div><strong>Requested:</strong> {r.amountCoins}</div>
                        </div>
                        <div className="text-xs text-blue-600 underline cursor-pointer mb-4 flex items-center gap-1" onClick={()=>window.open(r.screenshotLink, '_blank')}><Link size={12}/> View Proof Screenshot</div>
                        <div className="flex gap-2">
                            <button onClick={()=>setApprovalState({id: r.id, amount: ''})} className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-xs font-bold hover:bg-emerald-700">Approve & Pay</button>
                            <button onClick={()=>handleReject(r.id)} className="bg-red-500 text-white px-6 py-2 rounded-lg text-xs font-bold hover:bg-red-600">Reject</button>
                        </div>
                        </div>
                    ))}
                    {reqs.length === 0 && <div className="text-center py-10 text-gray-400">No transfer requests pending.</div>}
                </div>
                </>
            )}

            {tab === 'SETTINGS' && (
                <div className={cardStyle}>
                    <h4 className={`font-bold mb-4 ${headingStyle}`}>Add New Job Method</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div><label className={labelStyle}>Title</label><input className={inputStyle} placeholder="e.g. Like4Like" value={newMethod.title} onChange={e=>setNewMethod({...newMethod, title: e.target.value})}/></div>
                        <div><label className={labelStyle}>Min Amount</label><input className={inputStyle} placeholder="e.g. 5000 Coins" value={newMethod.min} onChange={e=>setNewMethod({...newMethod, min: e.target.value})}/></div>
                        <div><label className={labelStyle}>Wallet Label</label><input className={inputStyle} placeholder="e.g. User ID / Wallet" value={newMethod.walletLabel} onChange={e=>setNewMethod({...newMethod, walletLabel: e.target.value})}/></div>
                        <div><label className={labelStyle}>Status</label><div className="flex items-center gap-2 mt-2"><input type="checkbox" className="w-5 h-5" checked={newMethod.isActive} onChange={e=>setNewMethod({...newMethod, isActive: e.target.checked})} /><span className="text-sm font-bold">Active</span></div></div>
                        <div className="col-span-2"><label className={labelStyle}>Description / Instructions</label><textarea className={inputStyle} placeholder="Instructions for user..." value={newMethod.description} onChange={e=>setNewMethod({...newMethod, description: e.target.value})}/></div>
                    </div>
                    <button onClick={async () => {
                        if(!newMethod.title) return alert("Title required");
                        const m = { id: Date.now().toString(), title: newMethod.title, walletLabel: newMethod.walletLabel || 'User ID', minAmount: Number(newMethod.min) || 0, instruction: newMethod.description, isActive: newMethod.isActive };
                        // Note: Using 'any' cast as types might not fully support new fields yet, handled by store dynamic logic
                        await store.updateSettings({ ...store.settings, jobWithdrawMethods: [...store.settings.jobWithdrawMethods, m as any] });
                        saveAndNotify("Job Method Added!"); setNewMethod({title:'', min:'', description:'', walletLabel:'', isActive:true});
                    }} className="mt-4 bg-emerald-600 text-white px-6 py-2 rounded-lg font-bold">Add Method</button>
                    
                    <div className="mt-6 space-y-2">
                        {store.settings.jobWithdrawMethods.map((m: any) => (
                            <div key={m.id} className="flex justify-between items-center p-3 bg-gray-50 border rounded-lg">
                                <div>
                                    <span className="font-bold text-gray-800">{m.title} <span className="text-xs font-normal text-gray-500">(Min: {m.minAmount})</span></span>
                                    <span className={`ml-2 text-[10px] px-2 py-0.5 rounded ${m.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{m.isActive ? 'Active' : 'Inactive'}</span>
                                </div>
                                <button onClick={async () => {
                                    await store.updateSettings({ ...store.settings, jobWithdrawMethods: store.settings.jobWithdrawMethods.filter(x=>x.id!==m.id) });
                                    saveAndNotify("Removed");
                                }} className="text-red-500"><Trash2 size={18}/></button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
         </div>
      );
  };

  // 7. VIDEO & FOLDER MANAGER
  const VideoManager = () => {
      // ... (VideoManager content)
      const [newFolder, setNewFolder] = useState('');
      const [videoForm, setVideoForm] = useState({ id: '', title: '', url: '', folderId: '', description: '' });
      const [isEditing, setIsEditing] = useState(false);

      const saveVideo = async () => {
          if(!videoForm.folderId || !videoForm.url) return alert("Folder and URL required");
          const embedUrl = extractEmbedUrl(videoForm.url);
          const videoData = { 
              id: isEditing ? videoForm.id : Date.now().toString(), title: videoForm.title, url: embedUrl, description: videoForm.description 
          };

          let updatedSessions = [...store.settings.videoSessions];
          if (isEditing) {
              updatedSessions = updatedSessions.map(f => {
                  if (f.id === videoForm.folderId) {
                      const vIndex = f.videos.findIndex(v => v.id === videoForm.id);
                      if(vIndex >= 0) f.videos[vIndex] = { ...f.videos[vIndex], ...videoData }; 
                  }
                  return f;
              });
          } else {
              updatedSessions = updatedSessions.map(f => {
                  if (f.id === videoForm.folderId) return { ...f, videos: [...f.videos, videoData] };
                  return f;
              });
          }
          await store.updateSettings({ ...store.settings, videoSessions: updatedSessions });
          saveAndNotify(isEditing ? "Video Updated!" : "Video Added!");
          setVideoForm({ id: '', title: '', url: '', folderId: '', description: '' }); setIsEditing(false);
      };

      const deleteVideo = async (folderId: string, videoId: string) => {
          if(!window.confirm("Delete Video?")) return;
          const updatedSessions = store.settings.videoSessions.map(folder => {
              if (folder.id === folderId) return { ...folder, videos: folder.videos.filter(vid => vid.id !== videoId) };
              return folder;
          });
          await store.updateSettings({ ...store.settings, videoSessions: updatedSessions });
          saveAndNotify("Video Deleted");
      };

      return (
         <div className="space-y-6">
            {/* Create Folder */}
            <div className={cardStyle}>
               <h4 className={`font-bold flex items-center gap-2 mb-3 ${headingStyle}`}><FolderPlus size={18}/> Create New Folder</h4>
               <div className="flex gap-2">
                  <input className={inputStyle} placeholder="Folder Name (e.g. Graphic Design)" value={newFolder} onChange={e=>setNewFolder(e.target.value)}/>
                  <button onClick={async ()=>{
                      if(!newFolder) return;
                      const newSettings = { ...store.settings, videoSessions: [...store.settings.videoSessions, { id: Date.now().toString(), name: newFolder, videos: [] }] };
                      await store.updateSettings(newSettings);
                      saveAndNotify("Folder Created!");
                      setNewFolder('');
                  }} className="bg-emerald-600 text-white px-6 rounded-lg font-bold hover:bg-emerald-700">Create</button>
               </div>
            </div>

            {/* Add/Edit Video */}
            <div className={cardStyle}>
               <h4 className={`font-bold flex items-center gap-2 mb-3 ${headingStyle}`}><MonitorPlay size={18}/> {isEditing ? 'Edit Video' : 'Add Video to Folder'}</h4>
               <div className="space-y-3">
                  <select className={inputStyle} value={videoForm.folderId} onChange={e=>setVideoForm({...videoForm, folderId:e.target.value})} disabled={isEditing}>
                     <option value="">Select Target Folder</option>
                     {store.settings.videoSessions.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                  <input className={inputStyle} placeholder="Video Title" value={videoForm.title} onChange={e=>setVideoForm({...videoForm, title:e.target.value})}/>
                  <input className={inputStyle} placeholder="YouTube Link (Auto Converts to Embed)" value={videoForm.url} onChange={e=>setVideoForm({...videoForm, url:e.target.value})}/>
                  <textarea className={inputStyle} placeholder="Short Description (Optional)" value={videoForm.description} onChange={e=>setVideoForm({...videoForm, description:e.target.value})}/>
                  <div className="flex gap-2">
                      <button onClick={saveVideo} className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700">{isEditing ? 'Update Video' : 'Add Video'}</button>
                      {isEditing && <button onClick={()=>{setIsEditing(false); setVideoForm({ id: '', title: '', url: '', folderId: '', description: '' })}} className="bg-gray-400 text-white px-6 rounded-lg font-bold">Cancel</button>}
                  </div>
               </div>
            </div>

            {/* List */}
            <div className="space-y-4">
               {store.settings.videoSessions.map(f => (
                  <div key={f.id} className={cardStyle}>
                     <div className="flex justify-between items-center mb-3 border-b pb-2 border-gray-100">
                        <h5 className={`font-bold text-lg flex items-center gap-2 ${headingStyle}`}><Folder size={20} className="text-amber-500 fill-amber-500"/> {f.name}</h5>
                        <button onClick={async ()=>{
                            if(!window.confirm("Delete Folder & All Videos?")) return;
                            const newSettings = { ...store.settings, videoSessions: store.settings.videoSessions.filter(x => x.id !== f.id) };
                            await store.updateSettings(newSettings);
                        }} className="text-red-400 hover:text-red-600"><Trash2 size={18}/></button>
                     </div>
                     <div className="space-y-2">
                        {f.videos.map(v => (
                           <div key={v.id} className={`flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200 hover:bg-white transition`}>
                              <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600"><Video size={16}/></div>
                                  <div>
                                      <div className="text-sm font-bold text-gray-800">{v.title}</div>
                                      <div className="text-[10px] text-gray-500 truncate w-40">{v.url}</div>
                                  </div>
                              </div>
                              <div className="flex gap-2">
                                  <button onClick={()=>{ setVideoForm({id:v.id, title:v.title, url:v.url, description:v.description || '', folderId:f.id}); setIsEditing(true); window.scrollTo({top:0, behavior:'smooth'}); }} className="text-blue-500 p-2 hover:bg-blue-50 rounded"><Edit3 size={16}/></button>
                                  <button onClick={()=>deleteVideo(f.id, v.id)} className="text-red-500 p-2 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                              </div>
                           </div>
                        ))}
                        {f.videos.length === 0 && <p className="text-xs text-gray-400 italic">Empty folder</p>}
                     </div>
                  </div>
               ))}
            </div>
         </div>
      );
  };

  // 8. SUPPORT & TICKETS (RESTORED SETTINGS TAB)
  const SupportManager = () => {
      const [tab, setTab] = useState<'TICKETS'|'SETTINGS'>('TICKETS');
      const [replyState, setReplyState] = useState<{id: string, text: string} | null>(null);
      const [config, setConfig] = useState(store.settings.supportConfig);

      const submitReply = async () => {
          if(!replyState?.text) return;
          await store.updateTicket(replyState.id, { adminReply: replyState.text, status: 'CLOSED' });
          const t = store.supportTickets.find(x=>x.id===replyState.id);
          if(t) notifyUser(t.userId, "Support Reply", "Admin has replied to your ticket.");
          saveAndNotify("Reply Sent!");
          setReplyState(null);
      };

      const saveSupportConfig = async () => {
          await store.updateSettings({ ...store.settings, supportConfig: config });
          saveAndNotify("Support Config Saved!");
      };

      return (
          <div className="space-y-6">
              <div className="flex gap-2 border-b pb-2">
                  <button onClick={()=>setTab('TICKETS')} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab==='TICKETS'?'bg-emerald-600 text-white':'text-gray-500 hover:bg-gray-100'}`}>Tickets</button>
                  <button onClick={()=>setTab('SETTINGS')} className={`px-4 py-2 rounded-lg font-bold text-sm ${tab==='SETTINGS'?'bg-emerald-600 text-white':'text-gray-500 hover:bg-gray-100'}`}>Support Settings</button>
              </div>

              {tab === 'TICKETS' && (
                  <div className="space-y-4">
                      {store.supportTickets.slice().reverse().map(t => (
                          <div key={t.id} className={cardStyle}>
                              <UserRequestInfo userId={t.userId} />
                              <div className="flex justify-between mb-2 mt-3">
                                  <span className={`font-bold ${headingStyle}`}>{t.subject}</span>
                                  <span className={`text-[10px] px-2 py-1 rounded font-bold ${t.status==='OPEN'?'bg-green-100 text-green-800':'bg-gray-100 text-gray-600'}`}>{t.status}</span>
                              </div>
                              <p className={`text-sm mb-3 whitespace-pre-wrap ${textStyle}`}>{t.message}</p>
                              {t.adminReply && <div className="bg-blue-50 p-3 rounded text-sm text-blue-800 mb-2 border border-blue-100"><strong>Reply:</strong> {t.adminReply}</div>}
                              <div className="flex gap-2">
                                  <input className={inputStyle} placeholder="Type Reply..." value={replyState?.id === t.id ? replyState.text : ''} onChange={e=>setReplyState({id: t.id, text: e.target.value})}/>
                                  <button onClick={submitReply} className="bg-blue-600 text-white px-4 rounded-lg font-bold hover:bg-blue-700">Reply</button>
                              </div>
                          </div>
                      ))}
                  </div>
              )}

              {tab === 'SETTINGS' && (
                  <div className={cardStyle}>
                      <h4 className={`font-bold mb-4 ${headingStyle}`}>Support Contact Links</h4>
                      <div className="space-y-3">
                          <div><label className={labelStyle}>Free WhatsApp Group</label><input className={inputStyle} value={config.freeWhatsappGroupLink} onChange={e=>setConfig({...config, freeWhatsappGroupLink: e.target.value})}/></div>
                          <div><label className={labelStyle}>Telegram Channel</label><input className={inputStyle} value={config.freeTelegramChannelLink} onChange={e=>setConfig({...config, freeTelegramChannelLink: e.target.value})}/></div>
                          <div><label className={labelStyle}>Telegram Group</label><input className={inputStyle} value={config.freeTelegramGroupLink} onChange={e=>setConfig({...config, freeTelegramGroupLink: e.target.value})}/></div>
                          <div><label className={labelStyle}>Admin WhatsApp (Number)</label><input className={inputStyle} value={config.premiumAdminWhatsapp} onChange={e=>setConfig({...config, premiumAdminWhatsapp: e.target.value})}/></div>
                          <div><label className={labelStyle}>Support Link (Direct Chat)</label><input className={inputStyle} value={config.whatsappSupportLink} onChange={e=>setConfig({...config, whatsappSupportLink: e.target.value})}/></div>
                          <div><label className={labelStyle}>Premium Group Link</label><input className={inputStyle} value={config.premiumSupportGroupLink} onChange={e=>setConfig({...config, premiumSupportGroupLink: e.target.value})}/></div>
                          <div><label className={labelStyle}>Support Description Text</label><textarea className={inputStyle} value={config.supportDescription} onChange={e=>setConfig({...config, supportDescription: e.target.value})}/></div>
                      </div>
                      <button onClick={saveSupportConfig} className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold mt-4 shadow-lg">Save Settings</button>
                  </div>
              )}
          </div>
      );
  };

  // 9. SETTINGS MANAGER (Added Welcome Message)
  const SettingsManager = () => {
      const [globalSettings, setGlobalSettings] = useState(store.settings);

      const saveGlobal = async () => {
          await store.updateSettings(globalSettings);
          saveAndNotify("Settings Saved!");
      };

      return (
          <div className="space-y-6">
              <div className={cardStyle}>
                  <h4 className={`font-bold mb-4 flex items-center gap-2 ${headingStyle}`}><Settings size={20}/> General App Config</h4>
                  <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                          <div><label className={labelStyle}>Company Name</label><input className={inputStyle} value={globalSettings.companyName} onChange={e=>setGlobalSettings({...globalSettings, companyName:e.target.value})}/></div>
                          <div><label className={labelStyle}>Founder Name</label><input className={inputStyle} value={globalSettings.founderName} onChange={e=>setGlobalSettings({...globalSettings, founderName:e.target.value})}/></div>
                      </div>
                      
                      <div><label className={labelStyle}>Global Notice (Scrolling Text)</label><textarea className={inputStyle} value={globalSettings.noticeText} onChange={e=>setGlobalSettings({...globalSettings, noticeText:e.target.value})}/></div>
                      
                      {/* NEW: Welcome Message Editor */}
                      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                          <label className={labelStyle + " text-emerald-700"}>Welcome Modal Message (Login Popup)</label>
                          <textarea className={inputStyle} value={globalSettings.messages.welcomeMessage} onChange={e=>setGlobalSettings({...globalSettings, messages: {...globalSettings.messages, welcomeMessage: e.target.value}})} placeholder="Enter welcome message..."/>
                          <p className="text-[10px] text-gray-500 mt-1">This message appears when a user logs in.</p>
                      </div>

                      <div className="grid md:grid-cols-3 gap-4">
                          <div><label className={labelStyle}>Premium Fee</label><input type="number" className={inputStyle} value={globalSettings.premiumFee} onChange={e=>setGlobalSettings({...globalSettings, premiumFee:Number(e.target.value)})}/></div>
                          <div><label className={labelStyle}>Referral Signup Bonus</label><input type="number" className={inputStyle} value={globalSettings.referralConfig.signupBonus} onChange={e=>setGlobalSettings({...globalSettings, referralConfig:{...globalSettings.referralConfig, signupBonus:Number(e.target.value)}})}/></div>
                          <div><label className={labelStyle}>Ref Quiz Rate</label><input type="number" className={inputStyle} value={globalSettings.referralConfig.quizRate} onChange={e=>setGlobalSettings({...globalSettings, referralConfig:{...globalSettings.referralConfig, quizRate:Number(e.target.value)}})}/></div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                          <div><label className={labelStyle}>App Download Link</label><input className={inputStyle} value={globalSettings.appDownloadLink} onChange={e=>setGlobalSettings({...globalSettings, appDownloadLink:e.target.value})}/></div>
                          <div><label className={labelStyle}>Telegram Link</label><input className={inputStyle} value={globalSettings.telegramLink} onChange={e=>setGlobalSettings({...globalSettings, telegramLink:e.target.value})}/></div>
                      </div>
                  </div>
                  <button onClick={saveGlobal} className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold mt-6 shadow-lg hover:bg-blue-700">Save All Changes</button>
              </div>
          </div>
      );
  };

  // 10. NOTIFICATION SENDER
  const NotificationSender = () => {
      const [form, setForm] = useState({ title: '', message: '', link: '', linkName: '' });
      const [targetId, setTargetId] = useState('');

      const send = async () => {
          if(!form.title || !form.message) return alert("Title and Message required");
          const notif: any = {
              id: Date.now().toString(),
              ...form,
              type: 'TEXT', // Simplified type
              date: new Date().toISOString(),
              readBy: [],
              targetUserId: targetId || undefined // If empty, global
          };
          store.notifications.push(notif);
          await store.save();
          saveAndNotify("Notification Sent!");
          setForm({ title: '', message: '', link: '', linkName: '' });
      };

      return (
          <div className={cardStyle}>
              <h4 className={`font-bold mb-4 flex items-center gap-2 ${headingStyle}`}><BellRing size={20}/> Send Notification</h4>
              <div className="space-y-4">
                  <input className={inputStyle} placeholder="Title" value={form.title} onChange={e=>setForm({...form, title:e.target.value})}/>
                  <textarea className={inputStyle + " h-24"} placeholder="Message Body..." value={form.message} onChange={e=>setForm({...form, message:e.target.value})}/>
                  <div className="grid md:grid-cols-2 gap-4">
                      <input className={inputStyle} placeholder="Action Link (Optional)" value={form.link} onChange={e=>setForm({...form, link:e.target.value})}/>
                      <input className={inputStyle} placeholder="Link Button Name" value={form.linkName} onChange={e=>setForm({...form, linkName:e.target.value})}/>
                  </div>
                  <input className={inputStyle} placeholder="Specific User ID (Leave empty for All Users)" value={targetId} onChange={e=>setTargetId(e.target.value)}/>
                  <button onClick={send} className="w-full bg-purple-600 text-white py-3 rounded-lg font-bold hover:bg-purple-700 shadow-lg flex items-center justify-center gap-2"><Send size={18}/> Send Notification</button>
              </div>
          </div>
      );
  };

  // 11. PREMIUM MANAGER (Restored)
  const PremiumManager = () => {
      const list = store.premiumRequests.filter(r => r.status === 'PENDING');
      
      const approve = async (id: string) => {
          const req = store.premiumRequests.find(r=>r.id===id);
          if(!req) return;
          await store.updatePremiumRequest(id, 'APPROVED');
          const u = store.users.find(u=>u.id===req.userId);
          if(u) {
              await store.updateUser({ ...u, accountType: 'PREMIUM' });
              // Give ref bonus
              if(u.referrerId) {
                  const ref = store.users.find(r=>r.id===u.referrerId);
                  if(ref) {
                      const bonus = store.settings.referralConfig.level1Bonus || 50;
                      await store.updateUser({ ...ref, balanceMain: ref.balanceMain + bonus, pendingPremiumQuizzes: (ref.pendingPremiumQuizzes || 0) + (store.settings.premiumQuizConfig.quizzesPerRef || 5) });
                  }
              }
              notifyUser(u.id, "Premium Approved!", "You are now a premium member.");
          }
          saveAndNotify("Approved");
      };

      const reject = async (id: string) => {
          await store.updatePremiumRequest(id, 'REJECTED');
          saveAndNotify("Rejected");
      };

      return (
          <div className="space-y-4">
              <h3 className={`font-bold ${headingStyle}`}>Premium Requests ({list.length})</h3>
              {list.map(r => (
                  <div key={r.id} className={cardStyle}>
                      <UserRequestInfo userId={r.userId}/>
                      <div className="mt-3 bg-amber-50 p-3 rounded border border-amber-100 text-sm">
                          <p><strong>Method:</strong> {r.method} | <strong>From:</strong> {r.paymentFromNumber}</p>
                          <p className="mt-1"><strong>TrxID:</strong> <span className="font-mono bg-white px-2 rounded border">{r.transactionId}</span></p>
                      </div>
                      <div className="flex gap-2 mt-3">
                          <button onClick={()=>approve(r.id)} className="flex-1 bg-emerald-600 text-white py-2 rounded font-bold text-xs">Approve Premium</button>
                          <button onClick={()=>reject(r.id)} className="flex-1 bg-red-500 text-white py-2 rounded font-bold text-xs">Reject</button>
                      </div>
                  </div>
              ))}
              {list.length === 0 && <p className="text-center text-gray-400 py-10">No pending requests.</p>}
          </div>
      );
  };

  // MENU CONFIG
  const MenuItem = ({ id, label, icon: Icon }: any) => (
      <button onClick={() => { setView(id); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 p-3 rounded-lg transition mb-1 ${view === id ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
          <Icon size={20} /> <span className="font-medium text-sm">{label}</span>
      </button>
  );

  return (
    <div className={`min-h-screen flex ${darkMode ? 'bg-gray-900 text-gray-100' : 'bg-slate-50 text-gray-900'}`}>
        {toastMsg && <Toast message={toastMsg} onClose={()=>setToastMsg('')}/>}
        
        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 w-64 bg-slate-900 z-50 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 shadow-2xl`}>
            <div className="p-5 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2 font-bold text-white text-xl"><Logo size="small"/> Admin</div>
                <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400"><XCircle /></button>
            </div>
            <div className="p-4 overflow-y-auto h-[calc(100vh-80px)]">
                <MenuItem id="dashboard" label="Dashboard" icon={Layout}/>
                <div className="my-2 border-b border-slate-800"></div>
                <MenuItem id="users" label="Users Database" icon={Users}/>
                <MenuItem id="premium" label="Premium Requests" icon={Crown}/>
                <MenuItem id="tasks" label="Task Manager" icon={CheckSquare}/>
                <MenuItem id="social" label="Social Work" icon={ThumbsUp}/>
                <MenuItem id="withdraw" label="Withdrawals" icon={DollarSign}/>
                <MenuItem id="job-withdraw" label="Job Transfers" icon={Briefcase}/>
                <MenuItem id="videos" label="Video Tutorials" icon={PlayCircle}/>
                <MenuItem id="support" label="Support Tickets" icon={Headset}/>
                <MenuItem id="notifications" label="Notifications" icon={Bell}/>
                <div className="my-2 border-b border-slate-800"></div>
                <MenuItem id="settings" label="Global Settings" icon={Settings}/>
                <button onClick={onLogout} className="w-full flex items-center gap-3 p-3 rounded-lg text-red-400 hover:bg-slate-800 mt-4 transition"><LogOut size={20} /> Logout</button>
                
                <div className="mt-6 flex items-center justify-between px-3">
                    <span className="text-xs text-slate-500">Dark Mode</span>
                    <button onClick={()=>setDarkMode(!darkMode)} className={`w-10 h-5 rounded-full relative transition ${darkMode ? 'bg-emerald-600' : 'bg-slate-600'}`}>
                        <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-all ${darkMode ? 'left-6' : 'left-1'}`}></div>
                    </button>
                </div>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 md:ml-64 flex flex-col h-screen overflow-hidden">
            <header className={`h-16 shadow-sm flex items-center justify-between px-6 z-40 ${darkMode ? 'bg-gray-800 border-b border-gray-700' : 'bg-white'}`}>
                <div className="flex items-center gap-3">
                    <button onClick={() => setSidebarOpen(true)} className="md:hidden text-gray-500"><Menu/></button>
                    <h2 className={`font-bold text-lg capitalize ${headingStyle}`}>{view.replace('-', ' ')}</h2>
                </div>
                <div className="flex items-center gap-4">
                    <button className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                        <Bell size={20} className={darkMode ? 'text-gray-300' : 'text-gray-600'}/>
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                    </button>
                    <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white font-bold">A</div>
                </div>
            </header>

            <main className="flex-1 overflow-y-auto p-6 relative scroll-smooth">
                {view === 'dashboard' && <Dashboard />}
                {view === 'users' && <UserManagement />}
                {view === 'tasks' && <TaskManager />}
                {view === 'social' && <SocialManager />}
                {view === 'withdraw' && <WithdrawManager />}
                {view === 'job-withdraw' && <JobWithdrawManager />}
                {view === 'videos' && <VideoManager />}
                {view === 'support' && <SupportManager />}
                {view === 'settings' && <SettingsManager />}
                {view === 'notifications' && <NotificationSender />}
                {view === 'premium' && <PremiumManager />}
            </main>
        </div>
    </div>
  );
};