import RecordsPage from '../../components/RecordsPage';
export default function Page(){return <RecordsPage title="Supplier" endpoint="suppliers" fields={[{name:'name',label:'Supplier name',required:true},{name:'phone',label:'Phone number',required:true},{name:'address',label:'Address',required:true}]} />;}
