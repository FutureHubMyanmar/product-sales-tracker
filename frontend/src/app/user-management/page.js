import RecordsPage from '../../components/RecordsPage';
export default function Page(){return <RecordsPage title="User List" endpoint="users" fields={[{name:'name',label:'Name',required:true},{name:'email',label:'Email',type:'email',required:true},{name:'role_id',label:'Role'}]} />;}
