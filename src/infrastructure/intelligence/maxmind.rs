use maxminddb::Reader;
use std::net::IpAddr;
use std::sync::Arc;
// use tokio::sync::Mutex; 
// maxminddb::Reader maps the file into memory.

#[derive(Clone)]
pub struct GeoIpService {
    asn_db: Arc<Option<Reader<Vec<u8>>>>,
    #[allow(dead_code)]
    city_db: Arc<Option<Reader<Vec<u8>>>>,
}

impl GeoIpService {
    pub fn new(asn_path: &str, city_path: &str) -> Self {
        let asn_db = match Reader::open_readfile(asn_path) {
            Ok(reader) => {
                println!("Loaded ASN DB from {}", asn_path);
                Some(reader)
            },
            Err(_e) => {
                println!("Info: ASN DB not used/found (Optional).");
                None
            }
        };

        let city_db = match Reader::open_readfile(city_path) {
            Ok(reader) => {
                println!("Loaded City DB from {}", city_path);
                Some(reader)
            },
            Err(_e) => {
                println!("Info: City DB not used/found (Optional).");
                None
            }
        };

        Self {
            asn_db: Arc::new(asn_db),
            city_db: Arc::new(city_db),
        }
    }

    pub fn get_asn(&self, ip: IpAddr) -> Option<u32> {
        if let Some(reader) = self.asn_db.as_ref() {
             match reader.lookup::<maxminddb::geoip2::Asn>(ip) {
                 Ok(asn) => return asn.autonomous_system_number,
                 Err(_) => return None,
             }
        }
        None
    }

    pub fn get_org(&self, ip: IpAddr) -> Option<String> {
        if let Some(reader) = self.asn_db.as_ref() {
             match reader.lookup::<maxminddb::geoip2::Asn>(ip) {
                 Ok(asn) => return asn.autonomous_system_organization.map(|s| s.to_string()),
                 Err(_) => return None,
             }
        }
        None
    }

    pub fn get_country_iso(&self, ip: IpAddr) -> Option<String> {
        if let Some(reader) = self.city_db.as_ref() {
             match reader.lookup::<maxminddb::geoip2::City>(ip) {
                 Ok(city) => {
                     if let Some(country) = city.country {
                         return country.iso_code.map(|s| s.to_string());
                     }
                 },
                 Err(_) => return None,
             }
        }
        None
    }
}
