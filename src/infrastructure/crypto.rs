use aes_gcm::{
    aead::{Aead, AeadCore, KeyInit, OsRng},
    Aes256Gcm, Nonce, Key // Or GenericArray
};
use anyhow::Result;

pub struct CryptoService;

impl CryptoService {
    /// Encrypts data using AES-256-GCM.
    /// Returns: Nonce (12 bytes) + Ciphertext + Tag (16 bytes)
    pub fn encrypt(data: &[u8], key: &[u8; 32]) -> Result<Vec<u8>> {
        let key = Key::<Aes256Gcm>::from_slice(key);
        let cipher = Aes256Gcm::new(key);
        let nonce = Aes256Gcm::generate_nonce(&mut OsRng); // 96-bits; unique per message
        
        let ciphertext = cipher.encrypt(&nonce, data)
            .map_err(|e| anyhow::anyhow!("Encryption failure: {}", e))?;
            
        // Prepend Nonce to ciphertext for storage
        let mut combined = nonce.to_vec();
        combined.extend(ciphertext);
        
        Ok(combined)
    }

    /// Decrypts data using AES-256-GCM.
    /// Expects: Nonce (12 bytes) + Ciphertext + Tag
    pub fn decrypt(encrypted_data: &[u8], key: &[u8; 32]) -> Result<Vec<u8>> {
        if encrypted_data.len() < 12 {
            return Err(anyhow::anyhow!("Invalid ciphertext length"));
        }

        let key = Key::<Aes256Gcm>::from_slice(key);
        let cipher = Aes256Gcm::new(key);
        
        let nonce = Nonce::from_slice(&encrypted_data[..12]);
        let ciphertext = &encrypted_data[12..];
        
        let plaintext = cipher.decrypt(nonce, ciphertext)
             .map_err(|e| anyhow::anyhow!("Decryption failure: {}", e))?;
             
        Ok(plaintext)
    }
}
