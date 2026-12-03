import RecordsPage from '../../components/RecordsPage';
export default function Page(){return <RecordsPage title="Customer" endpoint="customers" fields={[{name:'name',label:'Name',required:true},{name:'phone',label:'Phone'},{name:'address',label:'Address'}]} />;}
