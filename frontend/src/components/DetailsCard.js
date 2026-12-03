import styles from './ProductDetailsFields.module.css';

export function detailInput(label, value, wide = false) {
  const display = value == null || value === '' ? '—' : value;
  return {label, wide, value: <input type="text" aria-label={label} value={display} disabled/>};
}

export default function DetailsCard({title, fields, className = ''}) {
  return <section className={`${styles.card} ${className}`}>
    <h2>{title}</h2>
    <dl className={styles.fields}>
      {fields.map(({label, value, wide})=><div key={label} className={wide ? styles.wide : undefined}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>)}
    </dl>
  </section>;
}
