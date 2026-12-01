import RecordsPage from '../../components/RecordsPage';
export default function Page(){return <RecordsPage title="User List" endpoint="users" note="Manage user records and assigned roles. Sign-in and permission enforcement are not configured yet." fields={[{name:'name',label:'Name',required:true},{name:'email',label:'Email',type:'email',required:true},{name:'role_id',label:'Role'}]} />;}
