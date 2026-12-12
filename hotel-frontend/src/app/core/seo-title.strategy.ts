import { Injectable, inject, DOCUMENT } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

const SITE = 'Hotel Brilant';

/**
 * Imposta per ogni rotta: <title>, meta description, Open Graph, canonical
 * e robots (noindex per login, area admin e pagine di pagamento).
 * I testi vengono da `title` e `data.description` della rotta.
 */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const built = this.buildTitle(snapshot);
    const title = built ? `${built} | ${SITE}` : SITE;
    this.title.setTitle(title);

    let route = snapshot.root;
    let noindex = !!route.data['noindex'];
    while (route.firstChild) {
      route = route.firstChild;
      noindex = noindex || !!route.data['noindex'];
    }
    const description: string | undefined = route.data['description'];

    if (description) {
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ property: 'og:description', content: description });
    }
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:site_name', content: SITE });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ name: 'robots', content: noindex ? 'noindex, nofollow' : 'index, follow' });
    this.setCanonical(snapshot.url.split(/[?#]/)[0]);
  }

  private setCanonical(path: string): void {
    const origin = this.doc.defaultView?.location?.origin;
    if (!origin) return;
    const href = origin + path;
    let link = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', href);
    this.meta.updateTag({ property: 'og:url', content: href });
  }
}
