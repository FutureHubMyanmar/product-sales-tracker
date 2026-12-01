import RecordsPage from '../../components/RecordsPage';
export default function Page(){return <RecordsPage title="Category" endpoint="categories" note="Create and manage product categories to organize your inventory." fields={[{name:'name',label:'Category name',required:true}]} />;}
