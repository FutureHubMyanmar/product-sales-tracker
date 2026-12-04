import {formatDate} from './dateDisplay';
import styles from './ProductDetailsFields.module.css';
import DetailsCard, {detailInput as input} from './DetailsCard';

const show = value => value == null || value === '' ? '-' : value;
const price = value => value == null || value === '' ? null : Number(value).toLocaleString('en-US', {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});

export default function ProductDetailsFields({product}) {
  const sold = product.status === 'SOLD';
  const productFields = [
    input('Product name', product.product_name, true),
    input('Category', product.category),
    input('Product model', product.model_name),
    input('Code / barcode', product.product_code),
    input('Supplier', product.supplier_name),
  ];
  const priceFields = [
    input('Purchase Price', price(product.purchase_price)),
    input('Sale Price', price(product.sold_unit_price ?? product.sale_price)),
    input('Warranty duration (months)', product.warranty_months),
    input('Customer warranty expiry', formatDate(product.customer_warranty_until)),
  ];
  const saleFields = [
    {label: 'Status', value: <div className={styles.status}><span className={`product-status ${sold ? 'is-sold' : 'is-available'}`}>{sold ? 'Sold' : 'Available'}</span></div>},
    input('Sale Date', formatDate(product.sold_date)),
    input('Customer', product.customer_name, true),
  ];
  const remark = [{label: 'Remark', wide: true,
    value: <div className={styles.remark}>{show(product.remark)}</div>,
  }];

  return <div className={styles.layout}>
    <div className={styles.column}>
      <DetailsCard title="Product overview" fields={productFields}/>
      <DetailsCard title="Notes" fields={remark}/>
    </div>
    <div className={styles.column}>
      <DetailsCard title="Pricing and warranty" fields={priceFields}/>
      <DetailsCard title="Sale information" fields={saleFields} className={styles.saleInformation}/>
    </div>
  </div>;
}
