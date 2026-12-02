import { AppLanguage } from './types';

export type TranslationKey =
  | 'nav.dashboard'
  | 'nav.paths'
  | 'nav.immersion'
  | 'nav.missions'
  | 'nav.labs'
  | 'nav.prosuite'
  | 'nav.exam'
  | 'nav.practice'
  | 'nav.assess'
  | 'nav.profileGroup'
  | 'nav.quizExam'
  | 'nav.mainLabel'
  | 'nav.profile'
  | 'nav.leaderboard'
  | 'nav.defense'
  | 'nav.debug'
  | 'nav.storyboards'
  | 'header.coursePrefix'
  | 'header.continue'
  | 'header.openCourse'
  | 'header.openMenu'
  | 'header.closeMenu'
  | 'header.languageLabel'
  | 'header.chooseLanguage'
  | 'header.bilingualTerms'
  | 'header.bilingualTermsHint'
  | 'header.search'
  | 'header.dailyChallenge'
  | 'header.placementTest'
  | 'header.passport'
  | 'header.cheatsheets'
  | 'header.certificate'
  | 'header.demo'
  | 'header.guidedTour'
  | 'header.lightMode'
  | 'header.darkMode'
  | 'greeting.morning'
  | 'greeting.afternoon'
  | 'greeting.evening'
  | 'home.heroTag'
  | 'home.heroHeadline'
  | 'home.heroSubheadline'
  | 'home.startCourse'
  | 'home.continueCourse'
  | 'home.openLabs'
  | 'home.searchPlaceholder'
  | 'home.tabRoadmap'
  | 'home.tabEssential'
  | 'home.tabMap'
  | 'home.tabCatalog'
  | 'dash.tabs'
  | 'dash.tabOverview'
  | 'dash.tabMatrix'
  | 'dash.tabSrs'
  | 'dash.tabCerts'
  | 'dash.tabTeam'
  | 'dash.tabBookmarks'
  | 'dash.tabQuests'
  | 'dash.welcome'
  | 'dash.coursesDone'
  | 'dash.resume'
  | 'dash.review'
  | 'dash.week'
  | 'dash.streak'
  | 'dash.goal'
  | 'dash.goalPick'
  | 'dash.dayActive'
  | 'dash.dayFrozen'
  | 'dash.dayNone'
  | 'dash.dayFuture'
  | 'dash.protect'
  | 'dash.tokens'
  | 'dash.protectOk'
  | 'dash.protectNone'
  | 'dash.protectDone'
  | 'dash.track'
  | 'dash.trackPct'
  | 'dash.cal'
  | 'dash.calSummary'
  | 'dash.less'
  | 'dash.more'
  | 'dash.frozen'
  | 'dash.actions'
  | 'dash.labs'
  | 'dash.labCourse'
  | 'dash.labQueue'
  | 'dash.labPcap'
  | 'dash.labBox'
  | 'dash.labAdMeta'
  | 'dash.labPcapMeta'
  | 'dash.labKqlMeta'
  | 'home.mapLabel'
  | 'home.stepNetwork'
  | 'home.stepTopology'
  | 'home.stepDone'
  | 'home.stepCurrent'
  | 'home.stepTodo'
  | 'home.listView'
  | 'home.essentialMode'
  | 'home.fullMode'
  | 'home.coursesValidated'
  | 'home.missionsSoc'
  | 'home.immersionDays'
  | 'home.bestExam'
  | 'home.xpEarned'
  | 'home.starsEarned'
  | 'home.chooseTrack'
  | 'home.phaseGoal'
  | 'home.openCourseBtn'
  | 'home.completedBadge'
  | 'home.catalogTitle'
  | 'home.catalogSubtitle'
  | 'home.allPhases'
  | 'home.prefsVoice'
  | 'home.prefsReadable'
  | 'home.prefsProjection'
  | 'home.prefsTransfer'
  | 'home.prefsReset'
  | 'home.prefsLanguage'
  | 'home.paceRelaxed'
  | 'home.paceSteady'
  | 'home.paceIntensive'
  | 'home.placementBtn'
  | 'home.dailyBtn'
  | 'home.passportBtn'
  | 'lesson.backToMap'
  | 'lesson.cheatsheets'
  | 'lesson.courseCounter'
  | 'lesson.badgeUnlocked'
  | 'lesson.badgeToUnlock'
  | 'lesson.tabAnimation'
  | 'lesson.tabAnimationShort'
  | 'lesson.tabGame'
  | 'lesson.tabFullCourse'
  | 'lesson.tabNotions'
  | 'lesson.tabCourseGuide'
  | 'lesson.tabLiveLab'
  | 'lesson.tabLiveLabStars'
  | 'lesson.ctaToCourse'
  | 'lesson.ctaToGame'
  | 'lesson.prevCourse'
  | 'lesson.nextCourse'
  | 'study.bannerTitle'
  | 'study.bannerSubtitle'
  | 'study.objectivesTitle'
  | 'study.conceptsTitle'
  | 'study.listenAudio'
  | 'study.stopAudio'
  | 'study.cliNote'
  | 'study.bilingualBadge'
  | 'study.switchLangPrompt'
  | 'anim.stepLabel'
  | 'anim.schemaLabel'
  | 'anim.voiceOn'
  | 'anim.voiceOff'
  | 'anim.pause'
  | 'anim.play'
  | 'anim.replay'
  | 'anim.loop'
  | 'anim.speed'
  | 'search.title'
  | 'search.placeholder'
  | 'search.noResults'
  | 'search.courseType'
  | 'search.glossaryType'
  | 'search.labType'
  | 'search.missionType'
  | 'search.close'
  | 'passport.title'
  | 'passport.sharedVerified'
  | 'passport.sharedUnverified'
  | 'passport.copyLink'
  | 'passport.linkCopied'
  | 'passport.copyCv'
  | 'passport.cvCopied'
  | 'passport.downloadSvg'
  | 'passport.printPdf'
  | 'cert.title'
  | 'cert.subtitle'
  | 'cert.downloadSvg'
  | 'cert.print';

type Dict = Record<TranslationKey, string>;

const FR: Dict = {
  'nav.dashboard': 'Dashboard',
  'nav.paths': 'Parcours',
  'nav.immersion': 'Immersion 5j',
  'nav.missions': 'Missions SOC',
  'nav.labs': 'Laboratoires',
  'nav.prosuite': 'Arène Pro',
  'nav.exam': 'Examen',
  'nav.practice': 'Pratiquer',
  'nav.assess': 'S’évaluer',
  'nav.profileGroup': 'Profil',
  'nav.quizExam': 'Quiz et examen',
  'nav.mainLabel': 'Navigation principale',
  'nav.profile': 'Mon profil',
  'nav.leaderboard': 'Classement',
  'nav.defense': 'Défense Live',
  'nav.debug': 'Debug & Mémo',
  'nav.storyboards': 'Storyboards',
  'header.coursePrefix': 'Cours',
  'header.continue': 'Continuer',
  'header.openCourse': 'Ouvrir le cours',
  'header.openMenu': 'Ouvrir le menu',
  'header.closeMenu': 'Fermer le menu',
  'header.languageLabel': 'Langue d’apprentissage',
  'header.chooseLanguage': 'Choisir la langue',
  'header.bilingualTerms': 'Repères techniques bilingues (EN/FR)',
  'header.bilingualTermsHint': 'Affiche la synthèse et les termes internationaux dans chaque cours',
  'header.search': 'Rechercher',
  'header.dailyChallenge': 'Défi du jour',
  'header.placementTest': 'Test de niveau',
  'header.passport': 'Passeport',
  'header.cheatsheets': 'Anti-sèches',
  'header.certificate': 'Certificat',
  'header.demo': 'Démo',
  'header.guidedTour': 'Visite guidée',
  'header.lightMode': 'Mode clair',
  'header.darkMode': 'Mode sombre',
  'greeting.morning': 'Bonjour',
  'greeting.afternoon': 'Bon après-midi',
  'greeting.evening': 'Bonsoir',
  'home.heroTag': 'Académie interactive Réseau, Cloud & Cybersécurité',
  'home.heroHeadline': 'Apprenez les réseaux, les systèmes et la défense SOC par la pratique',
  'home.heroSubheadline': '43 cours illustrés, 59 laboratoires temps réel, missions SIEM et examens blancs.',
  'home.startCourse': 'Démarrer le cours',
  'home.continueCourse': 'Reprendre le parcours',
  'home.openLabs': 'Ouvrir les laboratoires',
  'home.searchPlaceholder': 'Rechercher un cours, un lab ou un terme…',
  'home.tabRoadmap': 'Feuille de route',
  'home.tabEssential': 'Essentiel',
  'home.tabMap': 'Carte visuelle',
  'home.tabCatalog': 'Catalogue (43)',
  'dash.tabs': 'Sections du tableau de bord',
  'dash.tabOverview': 'Vue d’ensemble',
  'dash.tabMatrix': 'Matrice & MITRE',
  'dash.tabSrs': 'Révision SRS',
  'dash.tabCerts': 'Certifs & Entretiens',
  'dash.tabTeam': 'Équipe / Classe',
  'dash.tabBookmarks': 'Favoris',
  'dash.tabQuests': 'Quêtes',
  'dash.welcome': 'Bon retour, {name}',
  'dash.coursesDone': '{done}/{total} cours validés',
  'dash.resume': 'Reprendre ce cours',
  'dash.review': 'Revoir un cours',
  'dash.week': 'Ma semaine',
  'dash.streak': 'Série en cours',
  'dash.goal': 'Objectif : {n}/{goal} jours actifs',
  'dash.goalPick': 'Objectif hebdomadaire',
  'dash.dayActive': 'actif',
  'dash.dayFrozen': 'protégé',
  'dash.dayNone': 'pas d’activité',
  'dash.dayFuture': 'à venir',
  'dash.protect': 'Protéger la journée d’hier',
  'dash.tokens': 'Jetons : {n}',
  'dash.protectOk': 'La journée d’hier est protégée : votre série continue.',
  'dash.protectNone': 'Aucun jeton disponible. Validez une quête de la semaine pour en gagner.',
  'dash.protectDone': 'La journée d’hier est déjà validée ou protégée.',
  'dash.track': 'Parcours',
  'dash.trackPct': '{done}/{total} cours ({pct} %)',
  'dash.cal': 'Activité des 90 derniers jours',
  'dash.calSummary': 'Jours actifs : {a} · Jours protégés : {f} · Actions : {n}',
  'dash.less': 'Moins',
  'dash.more': 'Plus',
  'dash.frozen': 'Jour protégé',
  'dash.actions': '{date} · actions : {n}',
  'dash.labs': 'Laboratoires en direct',
  'dash.labCourse': 'Cours {n}',
  'dash.labQueue': 'File d’alertes SOC (triage L1/L2)',
  'dash.labPcap': 'Inspecteur PCAP / Wireshark',
  'dash.labBox': 'AttackBox locale et kits Docker',
  'dash.labAdMeta': 'Graphe d’attaque · Kerberoast · DCSync · GPO',
  'dash.labPcapMeta': 'Filtres en direct · Follow TCP Stream · Exfil DNS',
  'dash.labKqlMeta': 'Moteur KQL 4 tables · INC-4082 · SOAR',
  'home.mapLabel': 'Carte de votre parcours',
  'home.stepNetwork': 'Fondations Réseau',
  'home.stepTopology': 'Topologie 2D',
  'home.stepDone': 'Validé',
  'home.stepCurrent': 'En cours',
  'home.stepTodo': 'À faire',
  'home.listView': 'Voir en liste',
  'home.essentialMode': 'Vue essentielle',
  'home.fullMode': 'Mode complet',
  'home.coursesValidated': 'Cours validés',
  'home.missionsSoc': 'Missions SOC',
  'home.immersionDays': 'Immersion Pro',
  'home.bestExam': 'Examen blanc',
  'home.xpEarned': 'XP cumulés',
  'home.starsEarned': 'Étoiles',
  'home.chooseTrack': 'Spécialité visée',
  'home.phaseGoal': 'Objectif opérationnel',
  'home.openCourseBtn': 'Ouvrir',
  'home.completedBadge': 'Validé',
  'home.catalogTitle': 'Programme complet en 6 paliers',
  'home.catalogSubtitle': 'Chaque cours combine animation conceptuelle, théorie structurée, mini-jeu et laboratoire temps réel.',
  'home.allPhases': 'Tous les paliers',
  'home.prefsVoice': 'Voix :',
  'home.prefsReadable': 'Lecture',
  'home.prefsProjection': 'Projection',
  'home.prefsTransfer': 'Transfert & Classe',
  'home.prefsReset': 'Réinitialiser',
  'home.prefsLanguage': 'Langue :',
  'home.paceRelaxed': 'Tranquille',
  'home.paceSteady': 'Régulier',
  'home.paceIntensive': 'Intensif',
  'home.placementBtn': 'Test de niveau',
  'home.dailyBtn': 'Défi du jour',
  'home.passportBtn': 'Passeport',
  'lesson.backToMap': 'Retour à la carte de l’archipel',
  'lesson.cheatsheets': 'Anti-sèches terrain',
  'lesson.courseCounter': 'Cours {current}/{total}',
  'lesson.badgeUnlocked': 'Badge « {badge} »',
  'lesson.badgeToUnlock': 'Badge à débloquer : {badge}',
  'lesson.tabAnimation': '1. Animation · Schéma animé',
  'lesson.tabAnimationShort': '1. Animation · {duration}',
  'lesson.tabGame': '2. Mini-jeu · {title}',
  'lesson.tabFullCourse': '2. Cours complet (6 étapes)',
  'lesson.tabNotions': '3. Fiche de notions',
  'lesson.tabCourseGuide': '3. Cours & Guide pratique',
  'lesson.tabLiveLab': '4. Lab temps réel',
  'lesson.tabLiveLabStars': '3. Lab temps réel · Validation 3★',
  'lesson.ctaToCourse': 'Passer au cours complet (6 étapes)',
  'lesson.ctaToGame': 'Passer au mini-jeu',
  'lesson.prevCourse': 'Cours précédent',
  'lesson.nextCourse': 'Cours suivant',
  'study.bannerTitle': 'Guide d’étude multilingue · {language}',
  'study.bannerSubtitle': 'Synthèse pédagogique, objectifs clés et narration audio adaptés à votre langue d’apprentissage.',
  'study.objectivesTitle': 'Objectifs de maîtrise',
  'study.conceptsTitle': 'Notions & terminologie internationale',
  'study.listenAudio': 'Écouter le résumé audio ({lang})',
  'study.stopAudio': 'Arrêter l’audio',
  'study.cliNote': 'Les commandes terrain (Linux, PowerShell, Cisco, KQL, Suricata, Docker, Kubernetes) conservent leur syntaxe internationale standard utilisée en production.',
  'study.bilingualBadge': 'Apprentissage multilingue actif',
  'study.switchLangPrompt': 'Changer de langue',
  'anim.stepLabel': 'Étape {step}/{total}',
  'anim.schemaLabel': 'Schéma conceptuel animé',
  'anim.voiceOn': 'Voix ON',
  'anim.voiceOff': 'Voix OFF',
  'anim.pause': 'Pause',
  'anim.play': 'Lecture',
  'anim.replay': 'Rejouer',
  'anim.loop': 'Boucle',
  'anim.speed': 'Vitesse',
  'search.title': 'Recherche rapide Cyberland',
  'search.placeholder': 'Rechercher un cours, un laboratoire, un terme technique (FR / EN / ES / DE / AR)…',
  'search.noResults': 'Aucun résultat correspondant. Essayez « DNS », « Firewall », « Kubernetes », « SIEM »…',
  'search.courseType': 'Cours',
  'search.glossaryType': 'Glossaire',
  'search.labType': 'Laboratoire',
  'search.missionType': 'Mission SOC',
  'search.close': 'Fermer',
  'passport.title': 'Passeport de Compétences Cyberland',
  'passport.sharedVerified': 'Vue vérifiée partagée',
  'passport.sharedUnverified': 'Aperçu partagé (non vérifié)',
  'passport.copyLink': 'Copier le lien partageable',
  'passport.linkCopied': 'Lien copié',
  'passport.copyCv': 'Copier résumé LinkedIn / CV',
  'passport.cvCopied': 'Résumé CV copié',
  'passport.downloadSvg': 'Carte SVG',
  'passport.printPdf': 'Imprimer / PDF',
  'cert.title': 'Certificat de Compétences Cyberland',
  'cert.subtitle': 'Attestation de réussite au parcours pratique',
  'cert.downloadSvg': 'Télécharger SVG',
  'cert.print': 'Imprimer / PDF',
};

const EN: Dict = {
  'nav.dashboard': 'Dashboard',
  'nav.paths': 'Paths',
  'nav.immersion': '5-Day Immersion',
  'nav.missions': 'SOC Missions',
  'nav.labs': 'Labs',
  'nav.prosuite': 'Pro Arena',
  'nav.exam': 'Exam',
  'nav.practice': 'Practice',
  'nav.assess': 'Assess',
  'nav.profileGroup': 'Profile',
  'nav.quizExam': 'Quizzes & exam',
  'nav.mainLabel': 'Main navigation',
  'nav.profile': 'My Profile',
  'nav.leaderboard': 'Leaderboard',
  'nav.defense': 'Live Defense',
  'nav.debug': 'Debug & Notes',
  'nav.storyboards': 'Storyboards',
  'header.coursePrefix': 'Course',
  'header.continue': 'Continue',
  'header.openCourse': 'Open course',
  'header.openMenu': 'Open menu',
  'header.closeMenu': 'Close menu',
  'header.languageLabel': 'Learning language',
  'header.chooseLanguage': 'Choose language',
  'header.bilingualTerms': 'Bilingual technical guide (EN/FR)',
  'header.bilingualTermsHint': 'Show study brief & international terminology inside every course',
  'header.search': 'Search',
  'header.dailyChallenge': 'Daily Challenge',
  'header.placementTest': 'Placement Test',
  'header.passport': 'Skills Passport',
  'header.cheatsheets': 'Cheatsheets',
  'header.certificate': 'Certificate',
  'header.demo': 'Demo',
  'header.guidedTour': 'Guided Tour',
  'header.lightMode': 'Light mode',
  'header.darkMode': 'Dark mode',
  'greeting.morning': 'Good morning',
  'greeting.afternoon': 'Good afternoon',
  'greeting.evening': 'Good evening',
  'home.heroTag': 'Interactive Networking, Cloud & Cybersecurity Academy',
  'home.heroHeadline': 'Master networks, systems, and SOC defense through hands-on practice',
  'home.heroSubheadline': '43 interactive courses, 59 real-time labs, SIEM missions, and practice exams.',
  'home.startCourse': 'Start course',
  'home.continueCourse': 'Continue learning',
  'home.openLabs': 'Open labs',
  'home.searchPlaceholder': 'Search a course, lab, or technical term…',
  'home.tabRoadmap': 'Roadmap',
  'home.tabEssential': 'Essential',
  'home.tabMap': 'Visual Map',
  'home.tabCatalog': 'Catalog (43)',
  'dash.tabs': 'Dashboard sections',
  'dash.tabOverview': 'Overview',
  'dash.tabMatrix': 'Matrix & MITRE',
  'dash.tabSrs': 'SRS review',
  'dash.tabCerts': 'Certs & Interviews',
  'dash.tabTeam': 'Team / Class',
  'dash.tabBookmarks': 'Bookmarks',
  'dash.tabQuests': 'Quests',
  'dash.welcome': 'Welcome back, {name}',
  'dash.coursesDone': '{done}/{total} courses completed',
  'dash.resume': 'Resume this course',
  'dash.review': 'Review a course',
  'dash.week': 'My week',
  'dash.streak': 'Current streak',
  'dash.goal': 'Goal: {n}/{goal} active days',
  'dash.goalPick': 'Weekly goal',
  'dash.dayActive': 'active',
  'dash.dayFrozen': 'protected',
  'dash.dayNone': 'no activity',
  'dash.dayFuture': 'upcoming',
  'dash.protect': 'Protect yesterday',
  'dash.tokens': 'Tokens: {n}',
  'dash.protectOk': 'Yesterday is protected: your streak goes on.',
  'dash.protectNone': 'No token available. Complete a weekly quest to earn one.',
  'dash.protectDone': 'Yesterday is already active or protected.',
  'dash.track': 'Path',
  'dash.trackPct': '{done}/{total} courses ({pct}%)',
  'dash.cal': 'Activity over the last 90 days',
  'dash.calSummary': 'Active days: {a} · Protected days: {f} · Actions: {n}',
  'dash.less': 'Less',
  'dash.more': 'More',
  'dash.frozen': 'Protected day',
  'dash.actions': '{date} · actions: {n}',
  'dash.labs': 'Live labs',
  'dash.labCourse': 'Course {n}',
  'dash.labQueue': 'SOC alert queue (L1/L2 triage)',
  'dash.labPcap': 'PCAP / Wireshark inspector',
  'dash.labBox': 'Local AttackBox & Docker kits',
  'dash.labAdMeta': 'Attack graph · Kerberoast · DCSync · GPO',
  'dash.labPcapMeta': 'Live filters · Follow TCP Stream · DNS exfil',
  'dash.labKqlMeta': 'KQL engine, 4 tables · INC-4082 · SOAR',
  'home.mapLabel': 'Map of your learning path',
  'home.stepNetwork': 'Network Basics',
  'home.stepTopology': '2D Topology',
  'home.stepDone': 'Done',
  'home.stepCurrent': 'In progress',
  'home.stepTodo': 'To do',
  'home.listView': 'View as list',
  'home.essentialMode': 'Essential view',
  'home.fullMode': 'Full workspace',
  'home.coursesValidated': 'Courses completed',
  'home.missionsSoc': 'SOC Missions',
  'home.immersionDays': 'Pro Immersion',
  'home.bestExam': 'Practice Exam',
  'home.xpEarned': 'Total XP',
  'home.starsEarned': 'Stars',
  'home.chooseTrack': 'Target career track',
  'home.phaseGoal': 'Operational goal',
  'home.openCourseBtn': 'Open',
  'home.completedBadge': 'Completed',
  'home.catalogTitle': 'Full 6-Phase Analyst Curriculum',
  'home.catalogSubtitle': 'Every course combines animated diagrams, structured theory, interactive drills, and a real-time lab.',
  'home.allPhases': 'All phases',
  'home.prefsVoice': 'Voice:',
  'home.prefsReadable': 'Readable',
  'home.prefsProjection': 'Projection',
  'home.prefsTransfer': 'Transfer & Class',
  'home.prefsReset': 'Reset',
  'home.prefsLanguage': 'Language:',
  'home.paceRelaxed': 'Relaxed',
  'home.paceSteady': 'Steady',
  'home.paceIntensive': 'Intensive',
  'home.placementBtn': 'Placement Test',
  'home.dailyBtn': 'Daily Challenge',
  'home.passportBtn': 'Skills Passport',
  'lesson.backToMap': 'Back to learning map',
  'lesson.cheatsheets': 'Field cheatsheets',
  'lesson.courseCounter': 'Course {current}/{total}',
  'lesson.badgeUnlocked': 'Badge "{badge}"',
  'lesson.badgeToUnlock': 'Badge to unlock: {badge}',
  'lesson.tabAnimation': '1. Animation · Flow Diagram',
  'lesson.tabAnimationShort': '1. Animation · {duration}',
  'lesson.tabGame': '2. Interactive Drill · {title}',
  'lesson.tabFullCourse': '2. Full Course (6 Steps)',
  'lesson.tabNotions': '3. Core Concepts',
  'lesson.tabCourseGuide': '3. Course & Field Guide',
  'lesson.tabLiveLab': '4. Real-Time Lab',
  'lesson.tabLiveLabStars': '3. Live Lab · 3★ Validation',
  'lesson.ctaToCourse': 'Continue to full course (6 steps)',
  'lesson.ctaToGame': 'Start interactive drill',
  'lesson.prevCourse': 'Previous course',
  'lesson.nextCourse': 'Next course',
  'study.bannerTitle': 'Study Guide · {language}',
  'study.bannerSubtitle': 'Translated overview, core learning objectives, and native audio summary for this module.',
  'study.objectivesTitle': 'Learning Objectives',
  'study.conceptsTitle': 'Key Concepts & Industry Terminology',
  'study.listenAudio': 'Listen to audio summary ({lang})',
  'study.stopAudio': 'Stop audio',
  'study.cliNote': 'Production CLI commands (Linux, PowerShell, Cisco, KQL, Suricata, Docker, Kubernetes) intentionally keep their universal industry syntax.',
  'study.bilingualBadge': 'Learning in English',
  'study.switchLangPrompt': 'Switch language',
  'anim.stepLabel': 'Step {step}/{total}',
  'anim.schemaLabel': 'Animated conceptual diagram',
  'anim.voiceOn': 'Voice ON',
  'anim.voiceOff': 'Voice OFF',
  'anim.pause': 'Pause',
  'anim.play': 'Play',
  'anim.replay': 'Replay',
  'anim.loop': 'Loop',
  'anim.speed': 'Speed',
  'search.title': 'Quick Search · Cyberland',
  'search.placeholder': 'Search any course, lab, or technical term (EN / FR / ES / DE / AR)…',
  'search.noResults': 'No matching results. Try "DNS", "Firewall", "Kubernetes", "SIEM"…',
  'search.courseType': 'Course',
  'search.glossaryType': 'Glossary',
  'search.labType': 'Lab',
  'search.missionType': 'SOC Mission',
  'search.close': 'Close',
  'passport.title': 'Cyberland Skills Passport',
  'passport.sharedVerified': 'Verified shared view',
  'passport.sharedUnverified': 'Shared preview (unverified)',
  'passport.copyLink': 'Copy shareable link',
  'passport.linkCopied': 'Link copied',
  'passport.copyCv': 'Copy LinkedIn / CV summary',
  'passport.cvCopied': 'CV summary copied',
  'passport.downloadSvg': 'SVG Card',
  'passport.printPdf': 'Print / PDF',
  'cert.title': 'Cyberland Skills Certificate',
  'cert.subtitle': 'Hands-on training completion certificate',
  'cert.downloadSvg': 'Download SVG',
  'cert.print': 'Print / PDF',
};

const ES: Dict = {
  'nav.dashboard': 'Panel',
  'nav.paths': 'Rutas',
  'nav.immersion': 'Inmersión 5d',
  'nav.missions': 'Misiones SOC',
  'nav.labs': 'Laboratorios',
  'nav.prosuite': 'Arena Pro',
  'nav.exam': 'Examen',
  'nav.practice': 'Practicar',
  'nav.assess': 'Evaluarse',
  'nav.profileGroup': 'Perfil',
  'nav.quizExam': 'Quiz y examen',
  'nav.mainLabel': 'Navegación principal',
  'nav.profile': 'Mi perfil',
  'nav.leaderboard': 'Clasificación',
  'nav.defense': 'Defensa en vivo',
  'nav.debug': 'Debug y Guía',
  'nav.storyboards': 'Guiones',
  'header.coursePrefix': 'Curso',
  'header.continue': 'Continuar',
  'header.openCourse': 'Abrir el curso',
  'header.openMenu': 'Abrir menú',
  'header.closeMenu': 'Cerrar menú',
  'header.languageLabel': 'Idioma de aprendizaje',
  'header.chooseLanguage': 'Elegir idioma',
  'header.bilingualTerms': 'Guía técnica bilingüe (EN/ES)',
  'header.bilingualTermsHint': 'Muestra el resumen y los términos técnicos internacionales en cada curso',
  'header.search': 'Buscar',
  'header.dailyChallenge': 'Reto diario',
  'header.placementTest': 'Test de nivel',
  'header.passport': 'Pasaporte',
  'header.cheatsheets': 'Hojas de referencia',
  'header.certificate': 'Certificado',
  'header.demo': 'Demo',
  'header.guidedTour': 'Visita guiada',
  'header.lightMode': 'Modo claro',
  'header.darkMode': 'Modo oscuro',
  'greeting.morning': 'Buenos días',
  'greeting.afternoon': 'Buenas tardes',
  'greeting.evening': 'Buenas noches',
  'home.heroTag': 'Academia interactiva de Redes, Cloud y Ciberseguridad',
  'home.heroHeadline': 'Domina redes, sistemas y defensa SOC mediante la práctica',
  'home.heroSubheadline': '43 cursos interactivos, 59 laboratorios en tiempo real, misiones SIEM y exámenes.',
  'home.startCourse': 'Comenzar curso',
  'home.continueCourse': 'Continuar ruta',
  'home.openLabs': 'Abrir laboratorios',
  'home.searchPlaceholder': 'Buscar un curso, laboratorio o término…',
  'home.tabRoadmap': 'Hoja de ruta',
  'home.tabEssential': 'Esencial',
  'home.tabMap': 'Mapa visual',
  'home.tabCatalog': 'Catálogo (43)',
  'dash.tabs': 'Secciones del panel',
  'dash.tabOverview': 'Resumen',
  'dash.tabMatrix': 'Matriz y MITRE',
  'dash.tabSrs': 'Repaso SRS',
  'dash.tabCerts': 'Certificaciones y entrevistas',
  'dash.tabTeam': 'Equipo / Clase',
  'dash.tabBookmarks': 'Favoritos',
  'dash.tabQuests': 'Misiones',
  'dash.welcome': 'Hola de nuevo, {name}',
  'dash.coursesDone': '{done}/{total} cursos completados',
  'dash.resume': 'Retomar este curso',
  'dash.review': 'Repasar un curso',
  'dash.week': 'Mi semana',
  'dash.streak': 'Racha actual',
  'dash.goal': 'Objetivo: {n}/{goal} días activos',
  'dash.goalPick': 'Objetivo semanal',
  'dash.dayActive': 'activo',
  'dash.dayFrozen': 'protegido',
  'dash.dayNone': 'sin actividad',
  'dash.dayFuture': 'por venir',
  'dash.protect': 'Proteger el día de ayer',
  'dash.tokens': 'Fichas: {n}',
  'dash.protectOk': 'El día de ayer está protegido: tu racha continúa.',
  'dash.protectNone': 'No hay fichas. Completa una misión semanal para ganar una.',
  'dash.protectDone': 'El día de ayer ya está validado o protegido.',
  'dash.track': 'Ruta',
  'dash.trackPct': '{done}/{total} cursos ({pct} %)',
  'dash.cal': 'Actividad de los últimos 90 días',
  'dash.calSummary': 'Días activos: {a} · Días protegidos: {f} · Acciones: {n}',
  'dash.less': 'Menos',
  'dash.more': 'Más',
  'dash.frozen': 'Día protegido',
  'dash.actions': '{date} · acciones: {n}',
  'dash.labs': 'Laboratorios en vivo',
  'dash.labCourse': 'Curso {n}',
  'dash.labQueue': 'Cola de alertas SOC (triaje L1/L2)',
  'dash.labPcap': 'Inspector PCAP / Wireshark',
  'dash.labBox': 'AttackBox local y kits Docker',
  'dash.labAdMeta': 'Grafo de ataque · Kerberoast · DCSync · GPO',
  'dash.labPcapMeta': 'Filtros en vivo · Follow TCP Stream · Exfil DNS',
  'dash.labKqlMeta': 'Motor KQL, 4 tablas · INC-4082 · SOAR',
  'home.mapLabel': 'Mapa de tu ruta',
  'home.stepNetwork': 'Fundamentos de red',
  'home.stepTopology': 'Topología 2D',
  'home.stepDone': 'Completado',
  'home.stepCurrent': 'En curso',
  'home.stepTodo': 'Pendiente',
  'home.listView': 'Ver como lista',
  'home.essentialMode': 'Vista esencial',
  'home.fullMode': 'Modo completo',
  'home.coursesValidated': 'Cursos completados',
  'home.missionsSoc': 'Misiones SOC',
  'home.immersionDays': 'Inmersión Pro',
  'home.bestExam': 'Examen práctico',
  'home.xpEarned': 'XP totales',
  'home.starsEarned': 'Estrellas',
  'home.chooseTrack': 'Especialidad objetivo',
  'home.phaseGoal': 'Objetivo operativo',
  'home.openCourseBtn': 'Abrir',
  'home.completedBadge': 'Completado',
  'home.catalogTitle': 'Programa completo en 6 niveles',
  'home.catalogSubtitle': 'Cada curso combina esquemas animados, teoría estructurada, práctica y laboratorio en tiempo real.',
  'home.allPhases': 'Todos los niveles',
  'home.prefsVoice': 'Voz:',
  'home.prefsReadable': 'Lectura',
  'home.prefsProjection': 'Proyección',
  'home.prefsTransfer': 'Transferencia y Clase',
  'home.prefsReset': 'Reiniciar',
  'home.prefsLanguage': 'Idioma:',
  'home.paceRelaxed': 'Tranquilo',
  'home.paceSteady': 'Regular',
  'home.paceIntensive': 'Intensivo',
  'home.placementBtn': 'Test de nivel',
  'home.dailyBtn': 'Reto diario',
  'home.passportBtn': 'Pasaporte',
  'lesson.backToMap': 'Volver al mapa de aprendizaje',
  'lesson.cheatsheets': 'Guías rápidas',
  'lesson.courseCounter': 'Curso {current}/{total}',
  'lesson.badgeUnlocked': 'Insignia « {badge} »',
  'lesson.badgeToUnlock': 'Insignia por desbloquear: {badge}',
  'lesson.tabAnimation': '1. Animación · Esquema',
  'lesson.tabAnimationShort': '1. Animación · {duration}',
  'lesson.tabGame': '2. Práctica · {title}',
  'lesson.tabFullCourse': '2. Curso completo (6 pasos)',
  'lesson.tabNotions': '3. Conceptos clave',
  'lesson.tabCourseGuide': '3. Curso y Guía práctica',
  'lesson.tabLiveLab': '4. Lab en tiempo real',
  'lesson.tabLiveLabStars': '3. Lab en vivo · Validación 3★',
  'lesson.ctaToCourse': 'Ir al curso completo (6 pasos)',
  'lesson.ctaToGame': 'Ir al ejercicio interactivo',
  'lesson.prevCourse': 'Curso anterior',
  'lesson.nextCourse': 'Siguiente curso',
  'study.bannerTitle': 'Guía de estudio · {language}',
  'study.bannerSubtitle': 'Resumen pedagógico, objetivos de aprendizaje y narración en audio en tu idioma.',
  'study.objectivesTitle': 'Objetivos de aprendizaje',
  'study.conceptsTitle': 'Conceptos clave y terminología internacional',
  'study.listenAudio': 'Escuchar resumen en audio ({lang})',
  'study.stopAudio': 'Detener audio',
  'study.cliNote': 'Los comandos reales (Linux, PowerShell, Cisco, KQL, Suricata, Docker, Kubernetes) mantienen su sintaxis internacional estándar de producción.',
  'study.bilingualBadge': 'Aprendiendo en Español',
  'study.switchLangPrompt': 'Cambiar idioma',
  'anim.stepLabel': 'Paso {step}/{total}',
  'anim.schemaLabel': 'Esquema conceptual animado',
  'anim.voiceOn': 'Voz ON',
  'anim.voiceOff': 'Voz OFF',
  'anim.pause': 'Pausa',
  'anim.play': 'Reproducir',
  'anim.replay': 'Repetir',
  'anim.loop': 'Bucle',
  'anim.speed': 'Velocidad',
  'search.title': 'Búsqueda rápida · Cyberland',
  'search.placeholder': 'Buscar un curso, laboratorio o término (ES / EN / FR / DE / AR)…',
  'search.noResults': 'Sin resultados. Prueba con «DNS», «Firewall», «Kubernetes», «SIEM»…',
  'search.courseType': 'Curso',
  'search.glossaryType': 'Glosario',
  'search.labType': 'Laboratorio',
  'search.missionType': 'Misión SOC',
  'search.close': 'Cerrar',
  'passport.title': 'Pasaporte de Competencias Cyberland',
  'passport.sharedVerified': 'Vista compartida verificada',
  'passport.sharedUnverified': 'Vista previa compartida (no verificada)',
  'passport.copyLink': 'Copiar enlace compartible',
  'passport.linkCopied': 'Enlace copiado',
  'passport.copyCv': 'Copiar resumen LinkedIn / CV',
  'passport.cvCopied': 'Resumen copiado',
  'passport.downloadSvg': 'Tarjeta SVG',
  'passport.printPdf': 'Imprimir / PDF',
  'cert.title': 'Certificado de Competencias Cyberland',
  'cert.subtitle': 'Acreditación de finalización del itinerario práctico',
  'cert.downloadSvg': 'Descargar SVG',
  'cert.print': 'Imprimir / PDF',
};

const DE: Dict = {
  'nav.dashboard': 'Dashboard',
  'nav.paths': 'Lernpfade',
  'nav.immersion': '5-Tage-Praxis',
  'nav.missions': 'SOC-Missionen',
  'nav.labs': 'Labore',
  'nav.prosuite': 'Pro-Arena',
  'nav.exam': 'Prüfung',
  'nav.practice': 'Üben',
  'nav.assess': 'Prüfen',
  'nav.profileGroup': 'Profil',
  'nav.quizExam': 'Quiz & Prüfung',
  'nav.mainLabel': 'Hauptnavigation',
  'nav.profile': 'Mein Profil',
  'nav.leaderboard': 'Rangliste',
  'nav.defense': 'Live-Abwehr',
  'nav.debug': 'Debug & Guide',
  'nav.storyboards': 'Storyboards',
  'header.coursePrefix': 'Kurs',
  'header.continue': 'Fortsetzen',
  'header.openCourse': 'Kurs öffnen',
  'header.openMenu': 'Menü öffnen',
  'header.closeMenu': 'Menü schließen',
  'header.languageLabel': 'Lernsprache',
  'header.chooseLanguage': 'Sprache wählen',
  'header.bilingualTerms': 'Zweisprachige Fachbegriffe (EN/DE)',
  'header.bilingualTermsHint': 'Zeigt Zusammenfassung und internationale Fachbegriffe in jedem Kurs',
  'header.search': 'Suche',
  'header.dailyChallenge': 'Tagesaufgabe',
  'header.placementTest': 'Einstufungstest',
  'header.passport': 'Kompetenzpass',
  'header.cheatsheets': 'Spickzettel',
  'header.certificate': 'Zertifikat',
  'header.demo': 'Demo',
  'header.guidedTour': 'Geführte Tour',
  'header.lightMode': 'Heller Modus',
  'header.darkMode': 'Dunkler Modus',
  'greeting.morning': 'Guten Morgen',
  'greeting.afternoon': 'Guten Tag',
  'greeting.evening': 'Guten Abend',
  'home.heroTag': 'Interaktive Akademie für Netzwerke, Cloud & Cybersicherheit',
  'home.heroHeadline': 'Netzwerke, Systeme und SOC-Abwehr praxisnah meistern',
  'home.heroSubheadline': '43 interaktive Kurse, 59 Echtzeit-Labore, SIEM-Missionen und Probeprüfungen.',
  'home.startCourse': 'Kurs starten',
  'home.continueCourse': 'Lernpfad fortsetzen',
  'home.openLabs': 'Labore öffnen',
  'home.searchPlaceholder': 'Kurs, Labor oder Fachbegriff suchen…',
  'home.tabRoadmap': 'Fahrplan',
  'home.tabEssential': 'Kompakt',
  'home.tabMap': 'Übersichtskarte',
  'home.tabCatalog': 'Katalog (43)',
  'dash.tabs': 'Bereiche des Dashboards',
  'dash.tabOverview': 'Überblick',
  'dash.tabMatrix': 'Matrix & MITRE',
  'dash.tabSrs': 'SRS-Wiederholung',
  'dash.tabCerts': 'Zertifikate & Interviews',
  'dash.tabTeam': 'Team / Klasse',
  'dash.tabBookmarks': 'Favoriten',
  'dash.tabQuests': 'Quests',
  'dash.welcome': 'Willkommen zurück, {name}',
  'dash.coursesDone': '{done}/{total} Kurse abgeschlossen',
  'dash.resume': 'Kurs fortsetzen',
  'dash.review': 'Kurs wiederholen',
  'dash.week': 'Meine Woche',
  'dash.streak': 'Aktuelle Serie',
  'dash.goal': 'Ziel: {n}/{goal} aktive Tage',
  'dash.goalPick': 'Wochenziel',
  'dash.dayActive': 'aktiv',
  'dash.dayFrozen': 'geschützt',
  'dash.dayNone': 'keine Aktivität',
  'dash.dayFuture': 'bevorstehend',
  'dash.protect': 'Gestrigen Tag schützen',
  'dash.tokens': 'Token: {n}',
  'dash.protectOk': 'Der gestrige Tag ist geschützt: Deine Serie geht weiter.',
  'dash.protectNone': 'Kein Token verfügbar. Schließe eine Wochenquest ab, um eines zu verdienen.',
  'dash.protectDone': 'Der gestrige Tag ist bereits aktiv oder geschützt.',
  'dash.track': 'Lernpfad',
  'dash.trackPct': '{done}/{total} Kurse ({pct} %)',
  'dash.cal': 'Aktivität der letzten 90 Tage',
  'dash.calSummary': 'Aktive Tage: {a} · Geschützte Tage: {f} · Aktionen: {n}',
  'dash.less': 'Weniger',
  'dash.more': 'Mehr',
  'dash.frozen': 'Geschützter Tag',
  'dash.actions': '{date} · Aktionen: {n}',
  'dash.labs': 'Live-Labore',
  'dash.labCourse': 'Kurs {n}',
  'dash.labQueue': 'SOC-Alarmwarteschlange (L1/L2-Triage)',
  'dash.labPcap': 'PCAP-/Wireshark-Inspektor',
  'dash.labBox': 'Lokale AttackBox & Docker-Kits',
  'dash.labAdMeta': 'Angriffsgraph · Kerberoast · DCSync · GPO',
  'dash.labPcapMeta': 'Live-Filter · Follow TCP Stream · DNS-Exfil',
  'dash.labKqlMeta': 'KQL-Engine, 4 Tabellen · INC-4082 · SOAR',
  'home.mapLabel': 'Karte deines Lernpfads',
  'home.stepNetwork': 'Netzwerk-Grundlagen',
  'home.stepTopology': '2D-Topologie',
  'home.stepDone': 'Erledigt',
  'home.stepCurrent': 'Läuft',
  'home.stepTodo': 'Offen',
  'home.listView': 'Als Liste anzeigen',
  'home.essentialMode': 'Kompaktansicht',
  'home.fullMode': 'Vollansicht',
  'home.coursesValidated': 'Kurse abgeschlossen',
  'home.missionsSoc': 'SOC-Missionen',
  'home.immersionDays': 'Praxis-Tage',
  'home.bestExam': 'Probeprüfung',
  'home.xpEarned': 'Gesamt-XP',
  'home.starsEarned': 'Sterne',
  'home.chooseTrack': 'Ziel-Spezialisierung',
  'home.phaseGoal': 'Praxisziel',
  'home.openCourseBtn': 'Öffnen',
  'home.completedBadge': 'Erledigt',
  'home.catalogTitle': 'Vollständiger 6-Stufen-Lehrplan',
  'home.catalogSubtitle': 'Jeder Kurs vereint animierte Diagramme, strukturierte Theorie, Übungen und ein Echtzeit-Labor.',
  'home.allPhases': 'Alle Stufen',
  'home.prefsVoice': 'Stimme:',
  'home.prefsReadable': 'Lesemodus',
  'home.prefsProjection': 'Projektion',
  'home.prefsTransfer': 'Transfer & Klasse',
  'home.prefsReset': 'Zurücksetzen',
  'home.prefsLanguage': 'Sprache:',
  'home.paceRelaxed': 'Entspannt',
  'home.paceSteady': 'Regelmäßig',
  'home.paceIntensive': 'Intensiv',
  'home.placementBtn': 'Einstufungstest',
  'home.dailyBtn': 'Tagesaufgabe',
  'home.passportBtn': 'Kompetenzpass',
  'lesson.backToMap': 'Zurück zur Lernkarte',
  'lesson.cheatsheets': 'Praxis-Spickzettel',
  'lesson.courseCounter': 'Kurs {current}/{total}',
  'lesson.badgeUnlocked': 'Abzeichen „{badge}“',
  'lesson.badgeToUnlock': 'Freischaltbares Abzeichen: {badge}',
  'lesson.tabAnimation': '1. Animation · Ablaufschema',
  'lesson.tabAnimationShort': '1. Animation · {duration}',
  'lesson.tabGame': '2. Übung · {title}',
  'lesson.tabFullCourse': '2. Vollständiger Kurs (6 Schritte)',
  'lesson.tabNotions': '3. Kernkonzepte',
  'lesson.tabCourseGuide': '3. Kurs & Praxisleitfaden',
  'lesson.tabLiveLab': '4. Echtzeit-Labor',
  'lesson.tabLiveLabStars': '3. Live-Labor · 3★ Bewertung',
  'lesson.ctaToCourse': 'Weiter zum vollständigen Kurs (6 Schritte)',
  'lesson.ctaToGame': 'Zur interaktiven Übung',
  'lesson.prevCourse': 'Vorheriger Kurs',
  'lesson.nextCourse': 'Nächster Kurs',
  'study.bannerTitle': 'Lernleitfaden · {language}',
  'study.bannerSubtitle': 'Zusammenfassung, Lernziele und Audio-Vorlesefunktion in deiner gewählten Sprache.',
  'study.objectivesTitle': 'Lernziele',
  'study.conceptsTitle': 'Schlüsselkonzepte & internationale Fachterminologie',
  'study.listenAudio': 'Audio-Zusammenfassung anhören ({lang})',
  'study.stopAudio': 'Audio stoppen',
  'study.cliNote': 'Praxisbefehle (Linux, PowerShell, Cisco, KQL, Suricata, Docker, Kubernetes) behalten ihre weltweit einheitliche Produktionssyntax.',
  'study.bilingualBadge': 'Lernen auf Deutsch',
  'study.switchLangPrompt': 'Sprache wechseln',
  'anim.stepLabel': 'Schritt {step}/{total}',
  'anim.schemaLabel': 'Animiertes Konzeptdiagramm',
  'anim.voiceOn': 'Stimme EIN',
  'anim.voiceOff': 'Stimme AUS',
  'anim.pause': 'Pause',
  'anim.play': 'Start',
  'anim.replay': 'Neu starten',
  'anim.loop': 'Schleife',
  'anim.speed': 'Tempo',
  'search.title': 'Schnellsuche · Cyberland',
  'search.placeholder': 'Kurs, Labor oder Fachbegriff suchen (DE / EN / FR / ES / AR)…',
  'search.noResults': 'Keine Treffer. Versuche „DNS“, „Firewall“, „Kubernetes“, „SIEM“…',
  'search.courseType': 'Kurs',
  'search.glossaryType': 'Glossar',
  'search.labType': 'Labor',
  'search.missionType': 'SOC-Mission',
  'search.close': 'Schließen',
  'passport.title': 'Cyberland Kompetenzpass',
  'passport.sharedVerified': 'Verifizierte geteilte Ansicht',
  'passport.sharedUnverified': 'Geteilte Vorschau (nicht verifiziert)',
  'passport.copyLink': 'Freigabelink kopieren',
  'passport.linkCopied': 'Link kopiert',
  'passport.copyCv': 'LinkedIn / Lebenslauf-Text kopieren',
  'passport.cvCopied': 'Text kopiert',
  'passport.downloadSvg': 'SVG-Karte',
  'passport.printPdf': 'Drucken / PDF',
  'cert.title': 'Cyberland Kompetenzzertifikat',
  'cert.subtitle': 'Teilnahme- und Erfolgsbescheinigung',
  'cert.downloadSvg': 'SVG herunterladen',
  'cert.print': 'Drucken / PDF',
};

const AR: Dict = {
  'nav.dashboard': 'لوحة التحكم',
  'nav.paths': 'المسارات',
  'nav.immersion': 'تدريب 5 أيام',
  'nav.missions': 'مهام SOC',
  'nav.labs': 'المختبرات',
  'nav.prosuite': 'الساحة الاحترافية',
  'nav.exam': 'الامتحان',
  'nav.practice': 'تدرّب',
  'nav.assess': 'قيّم نفسك',
  'nav.profileGroup': 'الملف الشخصي',
  'nav.quizExam': 'الاختبارات والامتحان',
  'nav.mainLabel': 'التنقل الرئيسي',
  'nav.profile': 'ملفي',
  'nav.leaderboard': 'التصنيف',
  'nav.defense': 'الدفاع المباشر',
  'nav.debug': 'التصحيح والملخصات',
  'nav.storyboards': 'السيناريوهات',
  'header.coursePrefix': 'الدورة',
  'header.continue': 'متابعة',
  'header.openCourse': 'فتح الدورة',
  'header.openMenu': 'فتح القائمة',
  'header.closeMenu': 'إغلاق القائمة',
  'header.languageLabel': 'لغة التعلم',
  'header.chooseLanguage': 'اختر اللغة',
  'header.bilingualTerms': 'المصطلحات التقنية ثنائية اللغة (EN/AR)',
  'header.bilingualTermsHint': 'عرض الملخص والمصطلحات التقنية الدولية داخل كل دورة',
  'header.search': 'بحث',
  'header.dailyChallenge': 'التحدي اليومي',
  'header.placementTest': 'اختبار المستوى',
  'header.passport': 'جواز المهارات',
  'header.cheatsheets': 'أوراق مرجعية',
  'header.certificate': 'الشهادة',
  'header.demo': 'عرض توضيحي',
  'header.guidedTour': 'جولة إرشادية',
  'header.lightMode': 'الوضع الفاتح',
  'header.darkMode': 'الوضع الداكن',
  'greeting.morning': 'صباح الخير',
  'greeting.afternoon': 'مساء الخير',
  'greeting.evening': 'مساء الخير',
  'home.heroTag': 'أكاديمية تفاعلية للشبكات والسحابة والأمن السيبراني',
  'home.heroHeadline': 'أتقن الشبكات والأنظمة والدفاع السيبراني بالتطبيق العملي',
  'home.heroSubheadline': '43 دورة تفاعلية، 59 مختبراً حياً، مهام SIEM واختبارات تجريبية.',
  'home.startCourse': 'ابدأ الدورة',
  'home.continueCourse': 'متابعة المسار',
  'home.openLabs': 'فتح المختبرات',
  'home.searchPlaceholder': 'ابحث عن دورة أو مختبر أو مصطلح تقني…',
  'home.tabRoadmap': 'خريطة المسار',
  'home.tabEssential': 'الأساسي',
  'home.tabMap': 'الخريطة المرئية',
  'home.tabCatalog': 'الفهرس (43)',
  'dash.tabs': 'أقسام لوحة التحكم',
  'dash.tabOverview': 'نظرة عامة',
  'dash.tabMatrix': 'المصفوفة وMITRE',
  'dash.tabSrs': 'مراجعة SRS',
  'dash.tabCerts': 'الشهادات والمقابلات',
  'dash.tabTeam': 'الفريق / الصف',
  'dash.tabBookmarks': 'المفضلة',
  'dash.tabQuests': 'المهام',
  'dash.welcome': 'مرحبًا بعودتك، {name}',
  'dash.coursesDone': '{done}/{total} دورات مكتملة',
  'dash.resume': 'متابعة هذه الدورة',
  'dash.review': 'مراجعة دورة',
  'dash.week': 'أسبوعي',
  'dash.streak': 'السلسلة الحالية',
  'dash.goal': 'الهدف: {n}/{goal} أيام نشطة',
  'dash.goalPick': 'الهدف الأسبوعي',
  'dash.dayActive': 'نشط',
  'dash.dayFrozen': 'محمي',
  'dash.dayNone': 'لا نشاط',
  'dash.dayFuture': 'قادم',
  'dash.protect': 'حماية يوم أمس',
  'dash.tokens': 'الرموز: {n}',
  'dash.protectOk': 'تمت حماية يوم أمس: سلسلتك مستمرة.',
  'dash.protectNone': 'لا توجد رموز متاحة. أكمل مهمة أسبوعية لتكسب رمزًا.',
  'dash.protectDone': 'يوم أمس نشط أو محمي بالفعل.',
  'dash.track': 'المسار',
  'dash.trackPct': '{done}/{total} دورات ({pct}%)',
  'dash.cal': 'النشاط خلال آخر 90 يومًا',
  'dash.calSummary': 'الأيام النشطة: {a} · الأيام المحمية: {f} · الإجراءات: {n}',
  'dash.less': 'أقل',
  'dash.more': 'أكثر',
  'dash.frozen': 'يوم محمي',
  'dash.actions': '{date} · الإجراءات: {n}',
  'dash.labs': 'المختبرات المباشرة',
  'dash.labCourse': 'الدورة {n}',
  'dash.labQueue': 'قائمة تنبيهات SOC (فرز L1/L2)',
  'dash.labPcap': 'فاحص PCAP / Wireshark',
  'dash.labBox': 'AttackBox المحلية وحزم Docker',
  'dash.labAdMeta': 'مخطط الهجوم · Kerberoast · DCSync · GPO',
  'dash.labPcapMeta': 'مرشحات مباشرة · Follow TCP Stream · Exfil DNS',
  'dash.labKqlMeta': 'محرك KQL (4 جداول) · INC-4082 · SOAR',
  'home.mapLabel': 'خريطة مسارك',
  'home.stepNetwork': 'أساسيات الشبكات',
  'home.stepTopology': 'طوبولوجيا 2D',
  'home.stepDone': 'مكتمل',
  'home.stepCurrent': 'قيد التقدم',
  'home.stepTodo': 'لم يبدأ',
  'home.listView': 'عرض كقائمة',
  'home.essentialMode': 'العرض الأساسي',
  'home.fullMode': 'الوضع الكامل',
  'home.coursesValidated': 'الدورات المكتملة',
  'home.missionsSoc': 'مهام SOC',
  'home.immersionDays': 'التدريب المهني',
  'home.bestExam': 'الامتحان التجريبي',
  'home.xpEarned': 'نقاط XP',
  'home.starsEarned': 'النجوم',
  'home.chooseTrack': 'التخصص المستهدف',
  'home.phaseGoal': 'الهدف العملي',
  'home.openCourseBtn': 'فتح',
  'home.completedBadge': 'مكتمل',
  'home.catalogTitle': 'المنهج الكامل من 6 مراحل',
  'home.catalogSubtitle': 'تجمع كل دورة بين الرسوم التوضيحية المتحركة والنظرية المنظمة والتدريب العملي والمختبر المباشر.',
  'home.allPhases': 'جميع المراحل',
  'home.prefsVoice': 'الصوت:',
  'home.prefsReadable': 'القراءة',
  'home.prefsProjection': 'العرض',
  'home.prefsTransfer': 'النقل والفصل',
  'home.prefsReset': 'إعادة ضبط',
  'home.prefsLanguage': 'اللغة:',
  'home.paceRelaxed': 'هادئ',
  'home.paceSteady': 'منتظم',
  'home.paceIntensive': 'مكثف',
  'home.placementBtn': 'اختبار المستوى',
  'home.dailyBtn': 'التحدي اليومي',
  'home.passportBtn': 'جواز المهارات',
  'lesson.backToMap': 'العودة إلى خريطة التعلم',
  'lesson.cheatsheets': 'أوراق العمل المرجعية',
  'lesson.courseCounter': 'الدورة {current}/{total}',
  'lesson.badgeUnlocked': 'شارة « {badge} »',
  'lesson.badgeToUnlock': 'شارة للفتح: {badge}',
  'lesson.tabAnimation': '1. الرسم المتحرك · مخطط المفاهيم',
  'lesson.tabAnimationShort': '1. الرسم المتحرك · {duration}',
  'lesson.tabGame': '2. تدريب تفاعلي · {title}',
  'lesson.tabFullCourse': '2. الدورة الكاملة (6 خطوات)',
  'lesson.tabNotions': '3. المفاهيم الأساسية',
  'lesson.tabCourseGuide': '3. الدورة والدليل العملي',
  'lesson.tabLiveLab': '4. المختبر المباشر',
  'lesson.tabLiveLabStars': '3. المختبر الحي · تقييم 3★',
  'lesson.ctaToCourse': 'الانتقال إلى الدورة الكاملة (6 خطوات)',
  'lesson.ctaToGame': 'بدء التدريب التفاعلي',
  'lesson.prevCourse': 'الدورة السابقة',
  'lesson.nextCourse': 'الدورة التالية',
  'study.bannerTitle': 'دليل الدراسة · {language}',
  'study.bannerSubtitle': 'ملخص تعليمي وأهداف إتقان وقراءة صوتية بلغة التعلم التي اخترتها.',
  'study.objectivesTitle': 'أهداف الإتقان',
  'study.conceptsTitle': 'المفاهيم والمصطلحات التقنية الدولية',
  'study.listenAudio': 'الاستماع إلى الملخص الصوتي ({lang})',
  'study.stopAudio': 'إيقاف الصوت',
  'study.cliNote': 'تحتفظ الأوامر العملية (Linux وPowerShell وCisco وKQL وSuricata وDocker وKubernetes) بصيغتها القياسية الدولية المعتمدة في بيئات الإنتاج.',
  'study.bilingualBadge': 'التعلم باللغة العربية',
  'study.switchLangPrompt': 'تغيير اللغة',
  'anim.stepLabel': 'الخطوة {step}/{total}',
  'anim.schemaLabel': 'مخطط مفاهيمي متحرك',
  'anim.voiceOn': 'الصوت مفعّل',
  'anim.voiceOff': 'الصوت متوقف',
  'anim.pause': 'إيقاف مؤقت',
  'anim.play': 'تشغيل',
  'anim.replay': 'إعادة',
  'anim.loop': 'تكرار',
  'anim.speed': 'السرعة',
  'search.title': 'البحث السريع · Cyberland',
  'search.placeholder': 'ابحث عن دورة أو مختبر أو مصطلح تقني (AR / EN / FR / ES / DE)…',
  'search.noResults': 'لا توجد نتائج مطابقة. جرّب «DNS» أو «Firewall» أو «Kubernetes» أو «SIEM»…',
  'search.courseType': 'دورة',
  'search.glossaryType': 'قاموس',
  'search.labType': 'مختبر',
  'search.missionType': 'مهمة SOC',
  'search.close': 'إغلاق',
  'passport.title': 'جواز مهارات Cyberland',
  'passport.sharedVerified': 'عرض مشترك موثّق',
  'passport.sharedUnverified': 'معاينة مشتركة (غير موثّقة)',
  'passport.copyLink': 'نسخ رابط المشاركة',
  'passport.linkCopied': 'تم نسخ الرابط',
  'passport.copyCv': 'نسخ ملخص السيرة الذاتية / LinkedIn',
  'passport.cvCopied': 'تم نسخ الملخص',
  'passport.downloadSvg': 'بطاقة SVG',
  'passport.printPdf': 'طباعة / PDF',
  'cert.title': 'شهادة مهارات Cyberland',
  'cert.subtitle': 'شهادة إتمام المسار التدريبي العملي',
  'cert.downloadSvg': 'تنزيل SVG',
  'cert.print': 'طباعة / PDF',
};

const DICTIONARIES: Record<AppLanguage, Dict> = {
  fr: FR,
  en: EN,
  es: ES,
  de: DE,
  ar: AR,
};

export function translate(
  lang: AppLanguage,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  const dict = DICTIONARIES[lang] ?? FR;
  let template = dict[key] ?? FR[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      template = template.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return template;
}

export function getLocalizedGreeting(lang: AppLanguage, date: Date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return translate(lang, 'greeting.morning');
  if (h < 18) return translate(lang, 'greeting.afternoon');
  return translate(lang, 'greeting.evening');
}

export function getUiDictionaryValues(lang: AppLanguage): string[] {
  const dict = DICTIONARIES[lang];
  if (!dict) return [];
  return Object.values(dict).filter((v) => !v.includes('{'));
}
