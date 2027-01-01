'use client';
import { useState } from 'react';

export default function ArchiveVisual({ image, title, url, credit, license }:
  { image:string; title:string; url:string; credit:string; license?:string }) {
  const [failed,setFailed] = useState(false);
  return <figure style={{margin:'12px 0',overflowWrap:'anywhere'}}>
    <a href={url} target="_blank" rel="noreferrer">
      {failed ? 'Voir l’image sur Wikimedia Commons ↗' :
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={image} alt={title} referrerPolicy="no-referrer" loading="lazy"
          style={{width:'100%',height:'auto',maxHeight:320,objectFit:'contain',borderRadius:10,background:'var(--paper-tint)'}}
          onError={()=>setFailed(true)}/>}
    </a>
    <figcaption style={{fontSize:14,marginTop:6}}>{credit} · <a target="_blank" rel="noreferrer" href={url}>Notice ↗</a>
      {license && <> · <a target="_blank" rel="noreferrer" href={license}>{license==='https://creativecommons.org/licenses/by-sa/2.0/de/' ? 'CC BY-SA 2.0 DE' : 'CC BY-SA 3.0'} ↗</a></>}
    </figcaption>
  </figure>;
}
