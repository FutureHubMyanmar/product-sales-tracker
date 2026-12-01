import RecordsPage from '../../components/RecordsPage';
export default function Page(){return <RecordsPage title="Category" endpoint="categories" fields={[{name:'name',label:'Category name',required:true}]} />;}
