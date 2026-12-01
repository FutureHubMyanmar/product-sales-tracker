import RecordsPage from '../../components/RecordsPage';
export default function Page(){return <RecordsPage title="Customer" endpoint="customers" note="Add and manage customer details for product sales." fields={[{name:'name',label:'Name',required:true},{name:'phone',label:'Phone'},{name:'address',label:'Address'}]} />;}
