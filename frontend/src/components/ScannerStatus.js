import {useEffect, useState} from 'react';
import fetchApi from './fetchApi';

const labels = {
  connected: 'Scanner connected',
  disconnected: 'Scanner disconnected',
  unconfigured: 'Scanner not set up',
  unavailable: 'Scanner status unavailable',
  checking: 'Checking scanner',
};

export default function ScannerStatus({api}) {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    const controller = new AbortController();
    let timer;

    async function update() {
      try {
        const response = await fetchApi(`${api}/scanner/status`, {signal: controller.signal});
        const data = response.ok ? await response.json() : {};
        if (!controller.signal.aborted) setStatus(Object.hasOwn(labels, data.status) ? data.status : 'unavailable');
      } catch {
        if (!controller.signal.aborted) setStatus('unavailable');
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(update, 5000);
      }
    }

    update();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [api]);

  return <span className={`scanner-status scanner-status-${status}`} role="status">
    <span className="scanner-status-dot" aria-hidden="true"/>{labels[status]}
    {status === 'connected' && <span aria-hidden="true">😊</span>}
    {(status === 'disconnected' || status === 'unconfigured') && <span aria-hidden="true">😞</span>}
  </span>;
}
