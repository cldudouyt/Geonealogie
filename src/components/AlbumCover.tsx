'use client';
import { useState } from 'react';
import Link from 'next/link';

type Cover = { src: string; caption: string; title: string; name: string; href: string };
export default function AlbumCover({ photo }: { photo: Cover | null }) {
  const [failed, setFailed] = useState('');
  const current = photo && photo.src !== failed ? photo : null;
  const href = current?.href ?? '/map';
  // Native fragment navigation also activates the album's :target highlight.
  const CoverLink = current ? 'a' : Link;
  return <section className="cover" aria-labelledby="cover-title">
    <figure>
      <CoverLink href={href} tabIndex={-1} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={current?.src ?? '/horizon.svg'} alt="" fetchPriority="high"
          onError={() => { if (current) setFailed(current.src); }} />
      </CoverLink>
      {current?.caption && <figcaption>{current.caption}</figcaption>}
    </figure>
    <div>
      <p className="folio-kicker">{current ? 'Dans l’album' : 'Carte des origines'}</p>
      <h2 id="cover-title">{current?.title || <>Sur les traces<br/><em>de nos familles</em></>}</h2>
      <p>{current ? <>Photo associée à la fiche de {current.name}.</> :
        'Retrouvez les lieux de naissance de vos proches et explorez les branches de la famille.'}</p>
      <CoverLink className="primary-action" href={href}>{current ? 'Découvrir la photo' : 'Explorer la carte'} <span aria-hidden="true">→</span></CoverLink>
    </div>
  </section>;
}
