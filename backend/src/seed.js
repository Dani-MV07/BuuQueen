import mongoose from 'mongoose';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
import { AccommodationModel } from './models/accommodation.model.js';
import { CategoryModel } from './models/category.model.js';
import { HostModel } from './models/host.model.js';
import { ImageModel } from './models/image.model.js';
import { LocationModel } from './models/location.model.js';
import { ProfileModel } from './models/profile.model.js';
import { RevokeTokenModel } from './models/revoke_token.model.js';
import { RoleModel } from './models/role.model.js';
import { UserModel } from './models/user.model.js';
import { VariantModel } from './models/variant.model.js';
import { hashPassword } from './utils/password.util.js';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await Promise.all([
      ImageModel.deleteMany({}),
      VariantModel.deleteMany({}),
      AccommodationModel.deleteMany({}),
      HostModel.deleteMany({}),
      ProfileModel.deleteMany({}),
      RevokeTokenModel.deleteMany({}),
      UserModel.deleteMany({}),
      CategoryModel.deleteMany({}),
      LocationModel.deleteMany({}),
      RoleModel.deleteMany({})
    ]);

    const roleNames = [
      'Admin', 'Host', 'Guest', 'Supervisor', 'Editor', 'Moderador', 'Soporte',
      'Marketing', 'Recepcionista', 'Contable', 'Auditor', 'Colaborador',
      'Gestor', 'Analista', 'Comercial', 'Diseñador', 'Desarrollador',
      'Partner', 'Consultor', 'Observador'
    ];
    const roles = await RoleModel.insertMany(roleNames.map((name, index) => ({
      name,
      description: `Rol de ejemplo ${index + 1}: ${name}`,
      slug: index === 0 ? 'admin'
        : index === 1 ? 'host'
          : index === 2 ? 'guest'
            : `role-${index + 1}-${name.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')}`
    })));
    const roleByName = Object.fromEntries(roles.map(role => [role.slug, role]));
    const seedAdminPasswordHash = await hashPassword('1234');
    const seedPasswordHash = await hashPassword('BuuQueen123!');

    const hostSeeds = [
      {
        name: 'Lucía Martín',
        email: 'lucia.martin@buuqueen.local',
        slug: 'lucia-martin',
        hostSlug: 'lucia-martin-valencia',
        phone: '+34 611 240 001',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona valenciana especializada en escapadas junto al mar.',
        profileBio: 'Me encanta compartir rincones tranquilos de Valencia y recomendar buenos sitios para comer.',
        bio: 'Anfitriona en Valencia; te ayudo a descubrir la ciudad entre el mar y el casco antiguo.',
        description: 'Llevo ocho años recibiendo viajeros en Valencia. Preparo cada alojamiento con cuidado y comparto mis recomendaciones favoritas de playas, mercados y restaurantes locales.'
      },
      {
        name: 'Mateo Rius',
        email: 'mateo.rius@buuqueen.local',
        slug: 'mateo-rius',
        hostSlug: 'mateo-rius-barcelona',
        phone: '+34 611 240 002',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitrión de apartamentos urbanos en Barcelona.',
        profileBio: 'Soy arquitecto y me gusta ayudar a mis huéspedes a moverse por Barcelona como gente local.',
        bio: 'Arquitecto y anfitrión; conozco Barcelona barrio a barrio.',
        description: 'Compagino la arquitectura con la hospitalidad. Mis alojamientos están pensados para descansar después de explorar la ciudad y siempre recomiendo rutas a pie por los barrios menos conocidos.'
      },
      {
        name: 'Clara Soler',
        email: 'clara.soler@buuqueen.local',
        slug: 'clara-soler',
        hostSlug: 'clara-soler-girona',
        phone: '+34 611 240 003',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona de casas con encanto en Girona.',
        profileBio: 'Disfruto restaurando casas antiguas y enseñando los caminos y pueblos de Girona.',
        bio: 'Casas con historia, rutas tranquilas y consejos de Girona.',
        description: 'Restauro viviendas con materiales tradicionales y las preparo para estancias relajadas. Puedo recomendar rutas por el casco histórico, pueblos medievales y senderos cercanos.'
      },
      {
        name: 'Javier Romero',
        email: 'javier.romero@buuqueen.local',
        slug: 'javier-romero',
        hostSlug: 'javier-romero-madrid',
        phone: '+34 611 240 004',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitrión de estancias prácticas en el centro de Madrid.',
        profileBio: 'Madrileño de toda la vida; siempre tengo una recomendación de museo o terraza.',
        bio: 'Te ayudo a aprovechar Madrid con consejos locales y sencillos.',
        description: 'Llevo varios años alojando a viajeros y conozco bien las conexiones de transporte, los museos y los mercados de Madrid. Mi prioridad es que llegues con facilidad y descanses bien.'
      },
      {
        name: 'Inés Duarte',
        email: 'ines.duarte@buuqueen.local',
        slug: 'ines-duarte',
        hostSlug: 'ines-duarte-sevilla',
        phone: '+34 611 240 005',
        avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona sevillana apasionada por la historia y la gastronomía.',
        profileBio: 'Me gusta compartir la Sevilla de sus patios, sus plazas y sus pequeños bares.',
        bio: 'Sevilla se disfruta despacio; te paso mis lugares preferidos.',
        description: 'Recibo a mis huéspedes con recomendaciones personales para cada época del año. Puedo orientarte sobre visitas culturales, patios históricos y restaurantes familiares del barrio.'
      },
      {
        name: 'Pablo Molina',
        email: 'pablo.molina@buuqueen.local',
        slug: 'pablo-molina',
        hostSlug: 'pablo-molina-malaga',
        phone: '+34 611 240 006',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitrión de alojamientos cerca de la costa de Málaga.',
        profileBio: 'Soy aficionado al senderismo y a descubrir calas poco concurridas.',
        bio: 'Costa, montaña y recomendaciones para disfrutar Málaga.',
        description: 'Conozco tanto las playas como los senderos de los alrededores. Me gusta ayudar a planear estancias a medida, desde una visita breve al centro hasta varios días de excursiones.'
      },
      {
        name: 'Ainhoa Etxebarria',
        email: 'ainhoa.etxebarria@buuqueen.local',
        slug: 'ainhoa-etxebarria',
        hostSlug: 'ainhoa-etxebarria-bilbao',
        phone: '+34 611 240 007',
        avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona en Bilbao y guía de planes culturales.',
        profileBio: 'Me encanta el arte, la arquitectura de Bilbao y la cocina vasca.',
        bio: 'Arte, paseos junto a la ría y cocina local en Bilbao.',
        description: 'Te recomiendo museos, paseos por la ría y restaurantes donde probar platos tradicionales. Cuido especialmente la limpieza y dejo instrucciones claras para que la llegada sea sencilla.'
      },
      {
        name: 'Sofía Navarro',
        email: 'sofia.navarro@buuqueen.local',
        slug: 'sofia-navarro',
        hostSlug: 'sofia-navarro-zaragoza',
        phone: '+34 611 240 008',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona de apartamentos familiares en Zaragoza.',
        profileBio: 'Me dedico a la fotografía y conozco rincones muy fotogénicos de Zaragoza.',
        bio: 'Fotografía y paseos junto al Ebro: mis dos planes favoritos.',
        description: 'Preparo espacios cómodos para parejas y familias. Si te interesa la fotografía, puedo sugerirte buenos momentos y lugares para disfrutar de la arquitectura y las vistas del Ebro.'
      },
      {
        name: 'Diego Martín',
        email: 'diego.martin@buuqueen.local',
        slug: 'diego-martin',
        hostSlug: 'diego-martin-salamanca',
        phone: '+34 611 240 009',
        avatar: 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitrión de casas tranquilas en el centro histórico de Salamanca.',
        profileBio: 'Historiador de formación; me gusta contar las historias que esconden las calles.',
        bio: 'Descubre Salamanca con contexto, historia y buenos paseos.',
        description: 'Vivo cerca del centro histórico y puedo compartir rutas para conocer la universidad, las plazas y los patios menos concurridos. Mi alojamiento busca combinar comodidad con el carácter de la ciudad.'
      },
      {
        name: 'Alba Castillo',
        email: 'alba.castillo@buuqueen.local',
        slug: 'alba-castillo',
        hostSlug: 'alba-castillo-granada',
        phone: '+34 611 240 010',
        avatar: 'https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona granadina que comparte rutas por la ciudad y Sierra Nevada.',
        profileBio: 'Me gustan las caminatas al atardecer y recomendar miradores de Granada.',
        bio: 'Granada entre callejuelas, miradores y excursiones a la sierra.',
        description: 'Puedo ayudarte a organizar visitas por el Albaicín y excursiones a Sierra Nevada según la temporada. Me esfuerzo por que cada huésped se sienta cómodo y tenga información útil antes de llegar.'
      },
      {
        name: 'Camille Bernard',
        email: 'camille.bernard@buuqueen.local',
        slug: 'camille-bernard',
        hostSlug: 'camille-bernard-paris',
        phone: '+33 6 42 18 73 11',
        avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona parisina que recomienda paseos por barrios históricos.',
        profileBio: 'Me gusta el cine, las librerías antiguas y los cafés de barrio de París.',
        bio: 'Consejos parisinos para descubrir la ciudad más allá de los monumentos.',
        description: 'Comparto itinerarios para explorar París a pie y sugerencias de cafés, librerías y mercados. Cada espacio está preparado para que puedas descansar y sentirte como en casa.'
      },
      {
        name: 'Lorenzo Bianchi',
        email: 'lorenzo.bianchi@buuqueen.local',
        slug: 'lorenzo-bianchi',
        hostSlug: 'lorenzo-bianchi-roma',
        phone: '+39 333 284 5190',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitrión romano con recomendaciones de cocina y patrimonio local.',
        profileBio: 'Soy cocinero aficionado y siempre tengo una trattoria nueva que recomendar.',
        bio: 'Roma se conoce caminando y haciendo una pausa para comer bien.',
        description: 'Te ayudo a organizar visitas por los barrios históricos y comparto mis sitios favoritos para comer. Procuro que las indicaciones y la llegada al alojamiento sean claras desde el primer momento.'
      },
      {
        name: 'Beatriz Costa',
        email: 'beatriz.costa@buuqueen.local',
        slug: 'beatriz-costa',
        hostSlug: 'beatriz-costa-lisboa',
        phone: '+351 912 640 183',
        avatar: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona lisboeta de alojamientos con vistas y luz natural.',
        profileBio: 'Me encantan los tranvías, los miradores y la música en directo de Lisboa.',
        bio: 'Vistas, tranvías y recomendaciones para saborear Lisboa.',
        description: 'Conozco bien las colinas y los barrios de Lisboa. Puedo sugerirte recorridos cómodos, miradores para el atardecer y lugares donde escuchar música en directo.'
      },
      {
        name: 'Elise Van den Berg',
        email: 'elise.vandenberg@buuqueen.local',
        slug: 'elise-van-den-berg',
        hostSlug: 'elise-van-den-berg-amsterdam',
        phone: '+31 6 2847 1930',
        avatar: 'https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona en Ámsterdam y aficionada a recorrer la ciudad en bicicleta.',
        profileBio: 'Te puedo recomendar rutas junto a los canales y mercados de fin de semana.',
        bio: 'Ámsterdam en bicicleta, con paradas en mercados y cafés locales.',
        description: 'Comparto rutas sencillas para recorrer los canales y parques en bicicleta, además de consejos para visitar mercados locales. Mis alojamientos priorizan la calma y una buena conexión con el transporte.'
      },
      {
        name: 'Thomas Keller',
        email: 'thomas.keller@buuqueen.local',
        slug: 'thomas-keller',
        hostSlug: 'thomas-keller-berna',
        phone: '+41 79 284 61 39',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitrión en Berna, cerca de rutas junto al río y los Alpes.',
        profileBio: 'En mis días libres suelo hacer excursiones y probar recetas de temporada.',
        bio: 'Rutas por Berna y excursiones alpinas según el tiempo.',
        description: 'Puedo orientarte para disfrutar del casco antiguo, los paseos junto al río y excursiones en los alrededores. Adapto mis sugerencias a la temporada y a la experiencia que busques.'
      },
      {
        name: 'Greta Fischer',
        email: 'greta.fischer@buuqueen.local',
        slug: 'greta-fischer',
        hostSlug: 'greta-fischer-viena',
        phone: '+43 664 287 3910',
        avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitriona vienesa interesada en música, cafés y arquitectura.',
        profileBio: 'Me gusta la música clásica, pero también descubrir la escena cultural actual.',
        bio: 'Una Viena entre salas de conciertos y espacios culturales actuales.',
        description: 'Además de los lugares clásicos, puedo recomendarte galerías, conciertos y cafés de barrio. Cuido los detalles prácticos para que disfrutes la ciudad sin complicaciones.'
      },
      {
        name: 'Jakub Novák',
        email: 'jakub.novak@buuqueen.local',
        slug: 'jakub-novak',
        hostSlug: 'jakub-novak-praga',
        phone: '+420 602 418 735',
        avatar: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&w=400&h=400&q=80',
        userDescription: 'Anfitrión en Praga con recomendaciones para recorrer la ciudad a pie.',
        profileBio: 'Me gusta enseñar calles tranquilas y pequeños cafés lejos de las zonas más concurridas.',
        bio: 'Praga a pie, con pausas en cafés y rincones poco transitados.',
        description: 'Te ayudo a planear paseos por el centro y barrios con menos visitantes. También puedo recomendarte cafeterías y darte consejos de transporte para aprovechar mejor tu estancia.'
      }
    ];

    const users = await UserModel.insertMany([
      {
        name: 'Admin BuuQueen',
        email: 'admin@buuqueen.local',
        passwordHash: seedAdminPasswordHash,
        role_id: roleByName.admin._id,
        description: 'Cuenta administradora principal.',
        slug: 'admin-buuqueen'
      },
      ...hostSeeds.map(host => ({
        name: host.name,
        email: host.email,
        passwordHash: seedPasswordHash,
        role_id: roleByName.host._id,
        description: host.userDescription,
        slug: host.slug
      })),
      ...Array.from({ length: 2 }, (_, index) => ({
        name: `Huésped Ejemplo ${index + 1}`,
        email: `huesped${index + 1}@buuqueen.local`,
        passwordHash: seedPasswordHash,
        role_id: roleByName.guest._id,
        description: `Perfil huésped de ejemplo número ${index + 1}.`,
        slug: `huesped-ejemplo-${index + 1}`
      }))
    ]);
    const userByEmail = Object.fromEntries(users.map(user => [user.email, user]));
    const hostSeedByEmail = Object.fromEntries(hostSeeds.map(host => [host.email, host]));

    const categoryNames = [
      'Hotel', 'Apartamento', 'Casa rural', 'Hostal', 'Chalet', 'Villa',
      'Bungalow', 'Apartamento turístico', 'Casa de playa', 'Cabaña',
      'Dúplex', 'Estudio', 'Loft', 'Apartamento rural', 'Bed & Breakfast',
      'Casa en la montaña', 'Residencia', 'Piso compartido', 'Finca', 'Camping'
    ];
    const categories = await CategoryModel.insertMany(categoryNames.map((name, index) => ({
      name,
      description: `Categoría de alojamiento de ejemplo ${index + 1}: ${name}.`,
      slug: `categoria-${index + 1}-${name.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-')}`
    })));
    const categoryBySlug = Object.fromEntries(categories.map(category => [category.slug, category]));

    const cityData = [
      ['Valencia', 'España', 'Calle Mayor', 39.4699, -0.3763],
      ['Barcelona', 'España', 'Passeig de Gràcia', 41.3874, 2.1686],
      ['Girona', 'España', 'Carrer de la Força', 41.9794, 2.8214],
      ['Madrid', 'España', 'Gran Vía', 40.4168, -3.7038],
      ['Sevilla', 'España', 'Avenida de la Constitución', 37.3891, -5.9845],
      ['Málaga', 'España', 'Calle Larios', 36.7213, -4.4214],
      ['Bilbao', 'España', 'Gran Vía de Don Diego López', 43.2630, -2.9350],
      ['Zaragoza', 'España', 'Calle Don Jaime I', 41.6488, -0.8891],
      ['Salamanca', 'España', 'Plaza Mayor', 40.9650, -5.6639],
      ['Granada', 'España', 'Recogidas', 37.1773, -3.5986],
      ['París', 'Francia', 'Rue de Rivoli', 48.8566, 2.3522],
      ['Roma', 'Italia', 'Via del Corso', 41.9028, 12.4964],
      ['Lisboa', 'Portugal', 'Rua Augusta', 38.7223, -9.1393],
      ['Bruselas', 'Bélgica', 'Rue Neuve', 50.8503, 4.3517],
      ['Ámsterdam', 'Países Bajos', 'Damrak', 52.3676, 4.9041],
      ['Berna', 'Suiza', 'Marktgasse', 46.9480, 7.4474],
      ['Viena', 'Austria', 'Kärntner Straße', 48.2082, 16.3738],
      ['Praga', 'República Checa', 'Na Příkopě', 50.0755, 14.4378],
      ['Budapest', 'Hungría', 'Váci utca', 47.4979, 19.0402],
      ['Copenhague', 'Dinamarca', 'Strøget', 55.6761, 12.5683]
    ];
    const locations = await LocationModel.insertMany(cityData.map(([city, country, address, latitude, longitude], index) => ({
      country,
      city,
      address: `${address} ${index + 1}`,
      coordinates: [latitude, longitude],
      description: `Ubicación de ejemplo en ${city}, ${country}.`,
      slug: `ubicacion-${index + 1}-${city.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-')}`
    })));
    const locationBySlug = Object.fromEntries(locations.map(location => [location.slug, location]));

    const hosts = await HostModel.insertMany(hostSeeds.map(host => ({
      user_id: userByEmail[host.email]._id,
      bio: host.bio,
      description: host.description,
      slug: host.hostSlug
    })));
    const hostBySlug = Object.fromEntries(hosts.map(host => [host.slug, host]));
    const hostImages = await ImageModel.insertMany(hosts.map((host, index) => ({
      entity_type: 'Host',
      entity_id: host._id,
      url_image: hostSeeds[index].avatar,
      slug: `imagen-perfil-host-${hostSeeds[index].slug}`
    })));

    const accommodationNames = [
      'Hotel Vista al Mar', 'Apartamento en el corazón de Barcelona', 'Casa rural de Girona',
      'Chalet tranquilo en Madrid', 'Hostal Plaza Sevilla', 'Villa Málaga Sol',
      'Bungalow Bilbao Verde', 'Estudio Zaragoza Centro', 'Piso romántico Salamanca',
      'Casa colonial Granada', 'Apartamento París Clásico', 'Loft Roma Moderna',
      'Villa Lisboa Atlántico', 'Residencia Bruselas Norte', 'Dúplex Ámsterdam Central',
      'Chalet Suizo Berna', 'Hostal Viena Imperial', 'Apartamento Praga Vieja',
      'Casa Budapest Danubio', 'Estudio Copenhague Escandinavo'
    ];
    const accommodations = await AccommodationModel.insertMany(accommodationNames.map((title, index) => ({
      title,
      description: `Alojamiento de ejemplo ${index + 1} con todas las comodidades necesarias para una estancia agradable.`,
      slug: `alojamiento-ejemplo-${index + 1}`,
      category_id: categories[index]._id,
      location_id: locations[index]._id,
      host_id: hosts[index % hosts.length]._id,
      status: 'published',
      isActive: true
    })));
    const accommodationBySlug = Object.fromEntries(
      accommodations.map(accommodation => [accommodation.slug, accommodation])
    );

    const variantTypes = [
      { label: 'Estándar', priceFactor: 1, capacityOffset: 0, stockOffset: 1 },
      { label: 'Premium', priceFactor: 1.35, capacityOffset: 2, stockOffset: 3 },
      { label: 'Familiar', priceFactor: 1.65, capacityOffset: 4, stockOffset: 5 }
    ];
    const variants = await VariantModel.insertMany(accommodations.flatMap((accommodation, index) =>
      variantTypes.map((type, typeIndex) => ({
        accommodation_id: accommodation._id,
        sku: `BQ-${String(index + 1).padStart(3, '0')}-${type.label.slice(0, 3).toUpperCase()}`,
        price: Math.round((75 + (index * 17.5)) * type.priceFactor),
        stock: ((index + typeIndex) % 8) + type.stockOffset,
        capacity: ((index % 3) + type.capacityOffset + 1),
        description: `Opción ${type.label.toLocaleLowerCase('es')} para ${accommodation.title}.`,
        slug: `opcion-${type.label.toLocaleLowerCase('es')}-${index + 1}`,
        status: 'available',
        isActive: true
      }))
    ));

    const profiles = await ProfileModel.insertMany(users.map((user, index) => ({
      user_id: user._id,
      avatar: hostSeedByEmail[user.email]?.avatar || '',
      phone: hostSeedByEmail[user.email]?.phone || `+34 600 000 ${String(index + 1).padStart(3, '0')}`,
      bio: hostSeedByEmail[user.email]?.profileBio || `Perfil de ejemplo ${index + 1} de BuuQueen.`,
      deletedAt: null
    })));

    const revokeTokens = await RevokeTokenModel.insertMany(users.map((user, index) => ({
      tokenHash: crypto.createHash('sha256').update(`buuqueen-seed-token-${index + 1}-${Date.now()}`).digest('hex'),
      user_id: user._id,
      expiresAt: new Date(Date.now() + ((index + 1) * 24 * 60 * 60 * 1000))
    })));

    const photoIds = [
      'photo-1566073771259-6a8506099945', 'photo-1522708323590-d24dbb6b0267',
      'photo-1449158743715-0a90ebb6d2d8', 'photo-1582719478250-c89cae4dc85b',
      'photo-1564501049412-61c2a3083791', 'photo-1540541338287-41700207dee6',
      'photo-1571896349842-33c89424de2d', 'photo-1551884831-bbf3cdc6469e',
      'photo-1520250497591-112f2f40a3f4', 'photo-1499793983690-e29da59ef1c2',
      'photo-1505693416388-ac5ce068fe85', 'photo-1560448204-e02f11c3d0e2',
      'photo-1566665797739-1674de7a421a', 'photo-1584132967334-10e028bd69f7',
      'photo-1542314831-068cd1dbfeeb', 'photo-1578683010236-d716f9a3f461',
      'photo-1590490360182-c33d57733427', 'photo-1568495248636-6432b97bd949',
      'photo-1556020685-ae41abfc9365', 'photo-1587985064135-0366536eab42'
    ];
    const images = await ImageModel.insertMany(accommodations.map((accommodation, index) => ({
      entity_type: 'Accommodation',
      entity_id: accommodation._id,
      url_image: `https://images.unsplash.com/${photoIds[index]}?auto=format&fit=crop&w=1200&q=80`,
      slug: `imagen-alojamiento-ejemplo-${index + 1}`
    })));

    console.log('Seed completado correctamente.');
    console.log(JSON.stringify({
      roles: roles.length,
      users: users.length,
      categories: categories.length,
      locations: locations.length,
      hosts: hosts.length,
      hostImages: hostImages.length,
      accommodations: accommodations.length,
      variants: variants.length,
      images: images.length,
      profiles: profiles.length,
      revokeTokens: revokeTokens.length
    }, null, 2));
  } catch (error) {
    console.error('Error en el seed:', error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
};

seed();
