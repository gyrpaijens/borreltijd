// Startpunt. De volgorde is bewust gelijk aan het originele HTML-bestand:
// eerst de lasers en het vuurwerk (eigen canvassen), dan de app zelf.
import './styles.css';
import './sinterklaas.css';
import { TEXT } from './theme.js';
import './fx/pepernoten.js'; // zet op /sinterklaas het thema aan (vóór de app)
import './fx/lasers.js';
import './fx/fireworks.js';
import './legacy/borreltijd-app.js'; // mount de React-app in #root

document.title = TEXT.title;
