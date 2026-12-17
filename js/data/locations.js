// বাংলাদেশের ৮টি বিভাগ, প্রধান কৃষি জেলা, উপজেলা ও হ্যাভারসাইন দূরত্ব নির্ণয় ইঞ্জিন

window.KrishiLocations = (() => {
  const BANGLADESH_LOCATIONS = [
    // ঢাকা বিভাগ
    { id: 'dhaka', district: 'ঢাকা', division: 'ঢাকা', lat: 23.8103, lng: 90.4125, upazilas: ['সাভার', 'ধামরাই', 'কেরানীগঞ্জ', 'দোহার', 'নবাবগঞ্জ'] },
    { id: 'gazipur', district: 'গাজীপুর', division: 'ঢাকা', lat: 23.9999, lng: 90.4203, upazilas: ['শ্রীপুর', 'গাজীপুর সদর', 'কালিয়াকৈর', 'কাপাসিয়া', 'কালীগঞ্জ'] },
    { id: 'narsingdi', district: 'নরসিংদী', division: 'ঢাকা', lat: 23.9322, lng: 90.7151, upazilas: ['বেলাব', 'নরসিংদী সদর', 'শিবপুর', 'মনোহরদী', 'রায়পুরা'] },
    { id: 'munshiganj', district: 'মুন্সীগঞ্জ', division: 'ঢাকা', lat: 23.5422, lng: 90.5305, upazilas: ['টঙ্গীবাড়ী', 'সিরাজদিখান', 'মুন্সীগঞ্জ সদর', 'শ্রীনগর', 'লৌহজং'] },
    { id: 'manikganj', district: 'মানিকগঞ্জ', division: 'ঢাকা', lat: 23.8617, lng: 90.0003, upazilas: ['মানিকগঞ্জ সদর', 'সিংগাইর', 'সাটুরিয়া', 'ঘিওর', 'হরিরামপুর'] },
    { id: 'tangail', district: 'টাঙ্গাইল', division: 'ঢাকা', lat: 24.2513, lng: 89.9167, upazilas: ['মধুপুর', 'টাঙ্গাইল সদর', 'মির্জাপুর', 'সখীপুর', 'ঘাটাইল'] },
    { id: 'faridpur', district: 'ফরিদপুর', division: 'ঢাকা', lat: 23.6071, lng: 89.8429, upazilas: ['ফরিদপুর সদর', 'ভাঙ্গা', 'বোয়ালমারী', 'মধুখালী', 'সালথা'] },

    // রাজশাহী বিভাগ
    { id: 'bogura', district: 'বগুড়া', division: 'রাজশাহী', lat: 24.8481, lng: 89.373, upazilas: ['শিবগঞ্জ', 'শেরপুর', 'বগুড়া সদর', 'কাহালু', 'ধুনট'] },
    { id: 'rajshahi', district: 'রাজশাহী', division: 'রাজশাহী', lat: 24.3745, lng: 88.6042, upazilas: ['বাঘা', 'চারঘাট', 'পবা', 'গোদাগাড়ী', 'তানোর'] },
    { id: 'natore', district: 'নাটোর', division: 'রাজশাহী', lat: 24.4206, lng: 89.0003, upazilas: ['নাটোর সদর', 'গুরুদাসপুর', 'বড়াইগ্রাম', 'সিংড়া', 'লালপুর'] },
    { id: 'naogaon', district: 'নওগাঁ', division: 'রাজশাহী', lat: 24.7936, lng: 88.9318, upazilas: ['নওগাঁ সদর', 'মহাদেবপুর', 'সাপাহার', 'পোরশা', 'মান্দা'] },
    { id: 'pabna', district: 'পাবনা', division: 'রাজশাহী', lat: 24.0064, lng: 89.2372, upazilas: ['ঈশ্বরদী', 'আটঘরিয়া', 'সাঁথিয়া', 'পাবনা সদর', 'বেড়া'] },
    { id: 'chapainawabganj', district: 'চাঁপাইনবাবগঞ্জ', division: 'রাজশাহী', lat: 24.5965, lng: 88.2775, upazilas: ['শিবগঞ্জ', 'গোমস্তাপুর', 'নাচোল', 'চাঁপাইনবাবগঞ্জ সদর'] },

    // রংপুর বিভাগ
    { id: 'rangpur', district: 'রংপুর', division: 'রংপুর', lat: 25.7439, lng: 89.2752, upazilas: ['মিঠাপুকুর', 'পীরগাছা', 'রংপুর সদর', 'বদরগঞ্জ', 'কাউনিয়া'] },
    { id: 'dinajpur', district: 'দিনাজপুর', division: 'রংপুর', lat: 25.6217, lng: 88.6355, upazilas: ['বিরল', 'দিনাজপুর সদর', 'বীরগঞ্জ', 'চিরিরবন্দর', 'পার্বতীপুর'] },
    { id: 'thakurgaon', district: 'ঠাকুরগাঁও', division: 'রংপুর', lat: 26.0337, lng: 88.4617, upazilas: ['ঠাকুরগাঁও সদর', 'পীরগঞ্জ', 'রাণীশংকৈল', 'বালিয়াডাঙ্গী'] },

    // খুলনা বিভাগ
    { id: 'jashore', district: 'যশোর', division: 'খুলনা', lat: 23.1634, lng: 89.2182, upazilas: ['ঝিকরগাছা', 'যশোর সদর', 'মনিরামপুর', 'কেশবপুর', 'চৌগাছা'] },
    { id: 'khulna', district: 'খুলনা', division: 'খুলনা', lat: 22.8456, lng: 89.5403, upazilas: ['ডুমুরিয়া', 'রূপসা', 'ফুলতলা', 'পাইকগাছা', 'বটিয়াঘাটা'] },
    { id: 'chuadanga', district: 'চুয়াডাঙ্গা', division: 'খুলনা', lat: 23.6402, lng: 88.8418, upazilas: ['জীবননগর', 'দামুড়হুদা', 'আলমডাঙ্গা', 'চুয়াডাঙ্গা সদর'] },
    { id: 'kushtia', district: 'কুষ্টিয়া', division: 'খুলনা', lat: 23.9013, lng: 89.1204, upazilas: ['ভেড়ামারা', 'মিরপুর', 'কুমারখালী', 'কুষ্টিয়া সদর'] },

    // চট্টগ্রাম বিভাগ
    { id: 'cumilla', district: 'কুমিল্লা', division: 'চট্টগ্রাম', lat: 23.4607, lng: 91.1809, upazilas: ['চান্দিনা', 'দেবিদ্বার', 'বুড়িচং', 'দাউদকান্দি', 'কুমিল্লা সদর'] },
    { id: 'chattogram', district: 'চট্টগ্রাম', division: 'চট্টগ্রাম', lat: 22.3569, lng: 91.7832, upazilas: ['সীতাকুণ্ড', 'মিরসরাই', 'পটিয়া', 'হাটহাজারী', 'চন্দনাইশ'] },
    { id: 'bandarban', district: 'বান্দরবান', division: 'চট্টগ্রাম', lat: 22.1953, lng: 92.2184, upazilas: ['লামা', 'রুমা', 'বান্দরবান সদর', 'থানচি'] },

    // ময়মনসিংহ বিভাগ
    { id: 'mymensingh', district: 'ময়মনসিংহ', division: 'ময়মনসিংহ', lat: 24.7471, lng: 90.4203, upazilas: ['ভালুকা', 'ত্রিশাল', 'মুক্তাগাছা', 'ফুলবাড়িয়া', 'ময়মনসিংহ সদর'] },
    { id: 'jamalpur', district: 'জামালপুর', division: 'ময়মনসিংহ', lat: 24.9375, lng: 89.9378, upazilas: ['ইসলামপুর', 'সরিষাবাড়ী', 'মেলান্দহ', 'জামালপুর সদর'] },

    // সিলেট ও বরিশাল বিভাগ
    { id: 'sylhet', district: 'সিলেট', division: 'সিলেট', lat: 24.8949, lng: 91.8687, upazilas: ['জৈন্তাপুর', 'গোয়াইনঘাট', 'বিয়ানীবাজার', 'সিলেট সদর'] },
    { id: 'barishal', district: 'বরিশাল', division: 'বরিশাল', lat: 22.701, lng: 90.3535, upazilas: ['বানারীপাড়া', 'উজিরপুর', 'বাকেরগঞ্জ', 'বরিশাল সদর'] },
  ];

  const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  function toBn(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
  }

  function getLocationByDistrict(districtName) {
    return BANGLADESH_LOCATIONS.find((l) => l.district === districtName) || BANGLADESH_LOCATIONS[0];
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function calculateDistanceKm(districtA, districtB) {
    if (!districtA || !districtB) return 999;
    if (districtA === districtB) return 0;
    const locA = BANGLADESH_LOCATIONS.find((l) => l.district === districtA);
    const locB = BANGLADESH_LOCATIONS.find((l) => l.district === districtB);
    if (!locA || !locB) return 250;
    return haversineKm(locA.lat, locA.lng, locB.lat, locB.lng);
  }

  function findNearestDistrict(lat, lng) {
    let best = BANGLADESH_LOCATIONS[0];
    let minKm = Infinity;
    for (const loc of BANGLADESH_LOCATIONS) {
      const d = haversineKm(lat, lng, loc.lat, loc.lng);
      if (d < minKm) {
        minKm = d;
        best = loc;
      }
    }
    return best;
  }

  function getProximityMeta(buyerDistrict, sellerDistrict) {
    const distanceKm = calculateDistanceKm(buyerDistrict, sellerDistrict);
    const buyerLoc = getLocationByDistrict(buyerDistrict);
    const sellerLoc = getLocationByDistrict(sellerDistrict);

    if (buyerDistrict === sellerDistrict) {
      return {
        distanceKm: 0,
        tier: 'local',
        label: 'আপনার নিজ এলাকা',
        badgeClass: 'badge-local',
      };
    }
    if (distanceKm <= 85 || buyerLoc.division === sellerLoc.division) {
      return {
        distanceKm,
        tier: 'nearby',
        label: `কাছাকাছি এলাকা (~${toBn(distanceKm)} কিমি)`,
        badgeClass: 'badge-nearby',
      };
    }
    return {
      distanceKm,
      tier: 'distant',
      label: `দূরবর্তী এলাকা (~${toBn(distanceKm)} কিমি)`,
      badgeClass: 'badge-distant',
    };
  }

  return {
    BANGLADESH_LOCATIONS,
    toBn,
    getLocationByDistrict,
    calculateDistanceKm,
    findNearestDistrict,
    getProximityMeta,
  };
})();
