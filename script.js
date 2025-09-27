// Utilidades y comportamiento dinámico del sitio web de la Casa de Andalucía en Mataró.
(function () {
  const upcomingContainer = document.getElementById('upcoming-events');
  const pastContainer = document.getElementById('past-events-gallery');
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const PLACEHOLDER_IMAGE = 'img/placeholder.jpg';

  document.addEventListener('DOMContentLoaded', () => {
    setupSmoothScroll();
    updateCurrentYear();
    loadEvents();
  });

  async function loadEvents() {
    if (!upcomingContainer || !pastContainer) {
      return;
    }

    try {
      const response = await fetch('events.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`No se pudo cargar events.json: ${response.status}`);
      }

      const rawText = await response.text();
      const cleanedText = stripJsonComments(rawText);
      const parsed = JSON.parse(cleanedText);
      const events = Array.isArray(parsed) ? parsed : Array.isArray(parsed.events) ? parsed.events : [];

      const { upcoming, past } = splitEvents(events);
      renderUpcomingEvents(upcoming);
      renderPastEvents(past);
      injectEventsJsonLd(upcoming);
    } catch (error) {
      console.error('Error al cargar los eventos:', error);
      upcomingContainer.innerHTML = '<p class="status-message">No se pudieron cargar los eventos en este momento.</p>';
      pastContainer.innerHTML = '<p class="status-message">Vuelve más tarde para ver la galería de eventos previos.</p>';
    }
  }

  function stripJsonComments(input) {
    const commentPattern = /("(?:\\.|[^"\\])*")|\/\/.*|\/\*[\s\S]*?\*\//g;
    return input.replace(commentPattern, (match, capturedGroup) => (capturedGroup ? capturedGroup : ''));
  }

  function splitEvents(events) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming = [];
    const past = [];

    events.forEach((event) => {
      const eventDate = event.date ? new Date(event.date) : null;
      if (eventDate && !Number.isNaN(eventDate.getTime()) && eventDate >= today) {
        upcoming.push(event);
      } else {
        past.push(event);
      }
    });

    upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));
    past.sort((a, b) => new Date(b.date) - new Date(a.date));

    return { upcoming, past };
  }

  function renderUpcomingEvents(events) {
    upcomingContainer.textContent = '';

    if (!events.length) {
      const emptyMessage = document.createElement('p');
      emptyMessage.className = 'status-message';
      emptyMessage.textContent = 'No hay eventos próximos anunciados en este momento. ¡Vuelve pronto!';
      upcomingContainer.appendChild(emptyMessage);
      return;
    }

    const fragment = document.createDocumentFragment();

    events.forEach((event) => {
      fragment.appendChild(createUpcomingEventCard(event));
    });

    upcomingContainer.appendChild(fragment);
  }

  function createUpcomingEventCard(event) {
    const article = document.createElement('article');
    article.className = 'event-card';
    article.setAttribute('role', 'listitem');

    const imageSource = event.image || PLACEHOLDER_IMAGE;
    const image = document.createElement('img');
    image.src = imageSource;
    image.alt = event.imageAlt || event.title || 'Imagen descriptiva del evento';
    image.loading = 'lazy';
    article.appendChild(image);

    const content = document.createElement('div');
    content.className = 'event-card-content';

    const title = document.createElement('h3');
    title.textContent = event.title || 'Evento sin título';
    content.appendChild(title);

    const meta = document.createElement('p');
    meta.className = 'event-card-meta';
    meta.textContent = formatEventDate(event.date, event.time);
    content.appendChild(meta);

    if (event.description) {
      const description = document.createElement('p');
      description.className = 'event-card-description';
      description.textContent = event.description;
      content.appendChild(description);
    }

    if (event.location) {
      const locationEl = document.createElement('p');
      locationEl.className = 'event-card-meta';
      locationEl.textContent = `Lugar: ${event.location}`;
      content.appendChild(locationEl);
    }

    if (event.ctaLabel && event.ctaUrl) {
      const actions = document.createElement('div');
      actions.className = 'event-card-actions';

      const ctaLink = document.createElement('a');
      ctaLink.href = event.ctaUrl;
      const isExternal = /^https?:/i.test(event.ctaUrl);
      if (isExternal) {
        ctaLink.target = '_blank';
        ctaLink.rel = 'noopener';
      }
      ctaLink.textContent = event.ctaLabel;
      actions.appendChild(ctaLink);

      content.appendChild(actions);
    }

    article.appendChild(content);
    return article;
  }

  function renderPastEvents(events) {
    pastContainer.textContent = '';

    if (!events.length) {
      const emptyMessage = document.createElement('p');
      emptyMessage.className = 'status-message';
      emptyMessage.textContent = 'No hay eventos previos publicados por ahora.';
      pastContainer.appendChild(emptyMessage);
      return;
    }

    const fragment = document.createDocumentFragment();

    events.forEach((event) => {
      fragment.appendChild(createGalleryItem(event));
    });

    pastContainer.appendChild(fragment);
  }

  function createGalleryItem(event) {
    const figure = document.createElement('figure');

    const img = document.createElement('img');
    img.src = event.image || PLACEHOLDER_IMAGE;
    img.alt = event.imageAlt || event.title || 'Imagen de evento anterior';
    img.loading = 'lazy';
    figure.appendChild(img);

    const caption = document.createElement('figcaption');
    caption.textContent = `${event.title || 'Evento'} · ${formatEventDate(event.date, event.time)}`;
    figure.appendChild(caption);

    return figure;
  }

  function formatEventDate(dateString, timeString) {
    if (!dateString) {
      return 'Fecha por confirmar';
    }

    const isoString = timeString ? `${dateString}T${timeString}` : `${dateString}T12:00`;
    const date = new Date(isoString);

    if (Number.isNaN(date.getTime())) {
      return 'Fecha por confirmar';
    }

    const options = { dateStyle: 'long' };
    if (timeString) {
      options.timeStyle = 'short';
    }

    return new Intl.DateTimeFormat('es-ES', options).format(date);
  }

  function injectEventsJsonLd(events) {
    if (!events.length) {
      return;
    }

    const existingScript = document.getElementById('events-json-ld');
    if (existingScript) {
      existingScript.remove();
    }

    const canonicalLink = document.querySelector('link[rel="canonical"]');
    const fallbackUrl = canonicalLink ? canonicalLink.href : window.location.href;

    const eventSchemas = events.map((event) => {
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: event.title || 'Evento Casa de Andalucía en Mataró',
        description: event.description || 'Actividad organizada por la Casa de Andalucía en Mataró',
        startDate: event.time ? `${event.date}T${event.time}` : event.date,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: {
          '@type': 'Place',
          name: event.location || 'Casa de Andalucía en Mataró',
          address: event.location || 'Mataró, Barcelona'
        },
        organizer: {
          '@type': 'Organization',
          name: 'Casa de Andalucía en Mataró',
          url: fallbackUrl
        },
        url: event.ctaUrl && event.ctaUrl !== '#' ? event.ctaUrl : fallbackUrl
      };

      if (event.image) {
        schema.image = Array.isArray(event.image) ? event.image : [event.image];
      }
      if (event.endDate) {
        schema.endDate = event.endDate;
      }

      return schema;
    });

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'events-json-ld';
    script.textContent = JSON.stringify(eventSchemas, null, 2);
    document.head.appendChild(script);
  }

  function updateCurrentYear() {
    const yearTarget = document.getElementById('current-year');
    if (yearTarget) {
      yearTarget.textContent = String(new Date().getFullYear());
    }
  }

  function setupSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach((link) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') {
        return;
      }

      link.addEventListener('click', (event) => {
        const destinationId = targetId.slice(1);
        const destination = document.getElementById(destinationId);
        if (!destination) {
          return;
        }

        event.preventDefault();
        const behavior = reduceMotionQuery.matches ? 'auto' : 'smooth';
        destination.scrollIntoView({ behavior, block: 'start' });
        destination.setAttribute('tabindex', '-1');
        if (typeof destination.focus === 'function') {
          destination.focus({ preventScroll: true });
        }
        window.setTimeout(() => destination.removeAttribute('tabindex'), 400);
      });
    });
  }
})();
