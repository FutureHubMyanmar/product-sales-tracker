import RecordsPage from '../../components/RecordsPage';
export default function Page(){return <RecordsPage title="Product Model" endpoint="product-models" fields={[{name:'category_id',label:'Category',required:true},{name:'name',label:'Model name',required:true}]} />;}
