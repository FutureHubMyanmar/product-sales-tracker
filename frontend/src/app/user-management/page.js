import RecordsPage from '../../components/RecordsPage';
export default function Page(){return <RecordsPage title="User List" endpoint="users" note="Manage user accounts, passwords and assigned roles." fields={[{name:'name',label:'Name',required:true},{name:'email',label:'Email',type:'email',required:true},{name:'role_id',label:'Role'}]} />;}
