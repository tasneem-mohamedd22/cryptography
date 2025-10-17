document.addEventListener('DOMContentLoaded', function() {
    const plaintextInput = document.getElementById('plaintext');
    const keyInput = document.getElementById('key');
    const cipherSelect = document.getElementById('cipher');
    const resultOutput = document.getElementById('result');
    const encryptBtn = document.getElementById('encryptBtn');
    const decryptBtn = document.getElementById('decryptBtn');
    const clearBtn = document.getElementById('clearBtn');
    const copyBtn = document.getElementById('copyBtn');
    const multilayerToggle = document.getElementById('multilayerToggle');
    const multilayerOptions = document.getElementById('multilayerOptions');
    const multiLayerKeys = document.getElementById('multiLayerKeys');
    const errorMessage = document.getElementById('errorMessage');
    const keyHelp = document.getElementById('keyHelp');
    const sdesSection = document.getElementById('sdesSection');

    // Event Listeners
    cipherSelect.addEventListener('change', function() {
        updateKeyHelp();
    });
    
    multilayerToggle.addEventListener('change', function() {
        if (this.checked) {
            multilayerOptions.style.display = 'block';
            cipherSelect.disabled = true;
            keyInput.disabled = true;
            updateMultiLayerKeyInputs();
        } else {
            multilayerOptions.style.display = 'none';
            cipherSelect.disabled = false;
            keyInput.disabled = false;
        }
    });
    
    const checkboxes = document.querySelectorAll('.checkbox-container input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', updateMultiLayerKeyInputs);
    });
    
    encryptBtn.addEventListener('click', function() {
        processText('encrypt');
    });
    
    decryptBtn.addEventListener('click', function() {
        processText('decrypt');
    });
    
    clearBtn.addEventListener('click', function() {
        plaintextInput.value = '';
        keyInput.value = '';
        resultOutput.textContent = '';
        errorMessage.style.display = 'none';
        
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
        });
        
        multiLayerKeys.innerHTML = '';
    });
    
    copyBtn.addEventListener('click', function() {
        if (resultOutput.textContent) {
            const tempTextarea = document.createElement('textarea');
            tempTextarea.value = resultOutput.textContent;
            document.body.appendChild(tempTextarea);
            tempTextarea.select();
            document.execCommand('copy');
            document.body.removeChild(tempTextarea);
            
            const originalText = this.textContent;
            this.textContent = 'Copied!';
            setTimeout(() => {
                this.textContent = originalText;
            }, 2000);
        }
    });

    // Initialize
    updateKeyHelp();
});

// Update key help text based on selected cipher
function updateKeyHelp() {
    const cipherSelect = document.getElementById('cipher');
    const keyHelp = document.getElementById('keyHelp');
    const selectedCipher = cipherSelect.value;
    
    switch (selectedCipher) {
        case 'caesar':
            keyHelp.textContent = 'Enter a number (e.g., 3) for shift value.';
            break;
        case 'playfair':
            keyHelp.textContent = 'Enter a keyword (e.g., "MONARCHY").';
            break;
        case 'monoalphabetic':
            keyHelp.textContent = 'Enter a permutation of the alphabet or a keyword.';
            break;
        case 'vigenere':
            keyHelp.textContent = 'Enter a keyword (e.g., "KEY").';
            break;
        case 'railfence':
            keyHelp.textContent = 'Enter number of rails (e.g., 3).';
            break;
        case 'rowcolumn':
            keyHelp.textContent = 'Enter a keyword (e.g., "CRYPTO").';
            break;
        case 'sdes':
            keyHelp.textContent = 'Enter a 10-bit binary key (e.g., "1010101010").';
            break;
        default:
            keyHelp.textContent = 'Key format depends on the selected cipher.';
    }
}

// Update multilayer key inputs based on selected checkboxes
function updateMultiLayerKeyInputs() {
    const multiLayerKeys = document.getElementById('multiLayerKeys');
    multiLayerKeys.innerHTML = '';
    
    const checkboxes = document.querySelectorAll('.checkbox-container input[type="checkbox"]:checked');
    
    checkboxes.forEach(checkbox => {
        const cipherType = checkbox.value;
        const keyDiv = document.createElement('div');
        keyDiv.className = 'key-input';
        
        let helpText = '';
        switch (cipherType) {
            case 'caesar':
                helpText = 'number (e.g., 3)';
                break;
            case 'playfair':
            case 'monoalphabetic':
            case 'vigenere':
            case 'rowcolumn':
                helpText = 'keyword';
                break;
            case 'railfence':
                helpText = 'number of rails';
                break;
            case 'sdes':
                helpText = '10-bit binary key';
                break;
        }
        
        keyDiv.innerHTML = `
            <label for="key-${cipherType}">${cipherType.charAt(0).toUpperCase() + cipherType.slice(1)} Key:</label>
            <input type="text" id="key-${cipherType}" placeholder="Enter ${helpText}">
        `;
        
        multiLayerKeys.appendChild(keyDiv);
    });
}

// Show error message
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

// Main function to process text (encrypt or decrypt)
function processText(action) {
    try {
        const plaintextInput = document.getElementById('plaintext');
        const keyInput = document.getElementById('key');
        const cipherSelect = document.getElementById('cipher');
        const resultOutput = document.getElementById('result');
        const multilayerToggle = document.getElementById('multilayerToggle');
        
        const text = plaintextInput.value.trim();
        if (!text) {
            showError('Please enter text to process.');
            return;
        }
        
        let result = '';
        
        if (multilayerToggle.checked) {
            result = processMultiLayer(text, action);
        } else {
            const key = keyInput.value.trim();
            if (!key) {
                showError('Please enter a key.');
                return;
            }
            
            const selectedCipher = cipherSelect.value;
            result = processSingleCipher(selectedCipher, text, key, action);
        }
        
        resultOutput.textContent = result;
        
    } catch (error) {
        showError(error.message);
    }
}

// Process text with a single cipher
function processSingleCipher(cipher, text, key, action) {
    switch (cipher) {
        case 'caesar':
            return action === 'encrypt' ? 
                caesarEncrypt(text, parseInt(key)) : 
                caesarDecrypt(text, parseInt(key));
        
        case 'playfair':
            return action === 'encrypt' ? 
                playfairEncrypt(text, key) : 
                playfairDecrypt(text, key);
        
        case 'monoalphabetic':
            return action === 'encrypt' ? 
                monoalphabeticEncrypt(text, key) : 
                monoalphabeticDecrypt(text, key);
        
        case 'vigenere':
            return action === 'encrypt' ? 
                vigenereEncrypt(text, key) : 
                vigenereDecrypt(text, key);
        
        case 'railfence':
            return action === 'encrypt' ? 
                railFenceEncrypt(text, parseInt(key)) : 
                railFenceDecrypt(text, parseInt(key));
        
        case 'rowcolumn':
            return action === 'encrypt' ? 
                rowColumnEncrypt(text, key) : 
                rowColumnDecrypt(text, key);
        
        case 'sdes':
            return action === 'encrypt' ? 
                sdesEncrypt(text, key) : 
                sdesDecrypt(text, key);
        
        default:
            throw new Error('Invalid cipher selected.');
    }
}

// Process text with multiple ciphers
function processMultiLayer(text, action) {
    const checkboxes = document.querySelectorAll('.checkbox-container input[type="checkbox"]:checked');
    
    if (checkboxes.length === 0) {
        throw new Error('Please select at least one cipher for multi-layer encryption.');
    }
    
    let result = text;
    
    // For encryption, apply ciphers in order from top to bottom
    // For decryption, apply ciphers in reverse order (bottom to top)
    const ciphers = Array.from(checkboxes).map(checkbox => checkbox.value);
    
    if (action === 'decrypt') {
        ciphers.reverse();
    }
    
    for (const cipher of ciphers) {
        const keyInput = document.getElementById(`key-${cipher}`);
        if (!keyInput || !keyInput.value.trim()) {
            throw new Error(`Please enter a key for ${cipher} cipher.`);
        }
        
        const key = keyInput.value.trim();
        result = processSingleCipher(cipher, result, key, action);
    }
    
    return result;
}


// Cipher Implementations


// 1. Caesar Cipher
function caesarEncrypt(text, shift) {
    if (isNaN(shift)) {
        throw new Error('Caesar cipher key must be a number.');
    }
    
    // Ensure shift is within 0-25 range
    shift = ((shift % 26) + 26) % 26;
    
    return text.split('').map(char => {
        // Check if character is a letter
        if (/[a-zA-Z]/.test(char)) {
            // Get ASCII code
            const code = char.charCodeAt(0);
            
            // Handle uppercase letters
            if (code >= 65 && code <= 90) {
                return String.fromCharCode(((code - 65 + shift) % 26) + 65);
            }
            
            // Handle lowercase letters
            if (code >= 97 && code <= 122) {
                return String.fromCharCode(((code - 97 + shift) % 26) + 97);
            }
        }
        
        // Return non-alphabetic characters unchanged
        return char;
    }).join('');
}

function caesarDecrypt(text, shift) {
    // Decryption is just encryption with the negative shift
    return caesarEncrypt(text, 26 - shift);
}

// 2. Playfair Cipher
function playfairEncrypt(text, key) {
    // Prepare the key and generate the 5x5 matrix
    const matrix = generatePlayfairMatrix(key);
    
    // Prepare the plaintext (replace J with I, handle double letters, etc.)
    let prepared = preparePlayfairText(text);
    
    let result = '';
    
    // Process digraphs (pairs of letters)
    for (let i = 0; i < prepared.length; i += 2) {
        const char1 = prepared[i];
        const char2 = prepared[i + 1];
        
        // Find positions in the matrix
        const [row1, col1] = findPositionInMatrix(matrix, char1);
        const [row2, col2] = findPositionInMatrix(matrix, char2);
        
        let encChar1, encChar2;
        
        // Same row - take letters to the right (with wrapping)
        if (row1 === row2) {
            encChar1 = matrix[row1][(col1 + 1) % 5];
            encChar2 = matrix[row2][(col2 + 1) % 5];
        }
        // Same column - take letters below (with wrapping)
        else if (col1 === col2) {
            encChar1 = matrix[(row1 + 1) % 5][col1];
            encChar2 = matrix[(row2 + 1) % 5][col2];
        }
        // Rectangle - take letters at the opposite corners of the rectangle
        else {
            encChar1 = matrix[row1][col2];
            encChar2 = matrix[row2][col1];
        }
        
        result += encChar1 + encChar2;
    }
    
    return result;
}

function playfairDecrypt(text, key) {
    // Prepare the key and generate the 5x5 matrix
    const matrix = generatePlayfairMatrix(key);
    
    // Ensure text length is even
    if (text.length % 2 !== 0) {
        throw new Error('Playfair ciphertext must have an even length.');
    }
    
    let result = '';
    
    // Process digraphs (pairs of letters)
    for (let i = 0; i < text.length; i += 2) {
        const char1 = text[i].toUpperCase();
        const char2 = text[i + 1].toUpperCase();
        
        // Find positions in the matrix
        const [row1, col1] = findPositionInMatrix(matrix, char1);
        const [row2, col2] = findPositionInMatrix(matrix, char2);
        
        let decChar1, decChar2;
        
        // Same row - take letters to the left (with wrapping)
        if (row1 === row2) {
            decChar1 = matrix[row1][(col1 + 4) % 5]; // +4 is equivalent to -1 mod 5
            decChar2 = matrix[row2][(col2 + 4) % 5];
        }
        // Same column - take letters above (with wrapping)
        else if (col1 === col2) {
            decChar1 = matrix[(row1 + 4) % 5][col1];
            decChar2 = matrix[(row2 + 4) % 5][col2];
        }
        // Rectangle - take letters at the opposite corners of the rectangle
        else {
            decChar1 = matrix[row1][col2];
            decChar2 = matrix[row2][col1];
        }
        
        result += decChar1 + decChar2;
    }
    
    return result;
}

// Helper function to generate Playfair matrix
function generatePlayfairMatrix(key) {
    // Convert key to uppercase and remove non-alphabetic characters
    key = key.toUpperCase().replace(/[^A-Z]/g, '');
    
    // Replace J with I
    key = key.replace(/J/g, 'I');
    
    // Create the alphabet (without J)
    const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
    
    // Create a set to track used characters
    const used = new Set();
    
    // Initialize the matrix
    const matrix = Array(5).fill().map(() => Array(5));
    
    let row = 0;
    let col = 0;
    
    // First, fill with key characters (no duplicates)
    for (const char of key) {
        if (!used.has(char)) {
            matrix[row][col] = char;
            used.add(char);
            
            col++;
            if (col === 5) {
                col = 0;
                row++;
            }
        }
    }
    
    // Then, fill with remaining alphabet characters
    for (const char of alphabet) {
        if (!used.has(char)) {
            matrix[row][col] = char;
            used.add(char);
            
            col++;
            if (col === 5) {
                col = 0;
                row++;
            }
        }
    }
    
    return matrix;
}

// Helper function to prepare text for Playfair cipher
function preparePlayfairText(text) {
    // Convert to uppercase and remove non-alphabetic characters
    text = text.toUpperCase().replace(/[^A-Z]/g, '');
    
    // Replace J with I
    text = text.replace(/J/g, 'I');
    
    // Handle double letters by inserting 'X' between them
    let prepared = '';
    for (let i = 0; i < text.length; i++) {
        prepared += text[i];
        
        // If this is not the last character and the next character is the same,
        // insert 'X' (unless the current character is already 'X')
        if (i + 1 < text.length && text[i] === text[i + 1] && text[i] !== 'X') {
            prepared += 'X';
        }
    }
    
    // If the length is odd, append 'X'
    if (prepared.length % 2 !== 0) {
        prepared += 'X';
    }
    
    return prepared;
}

// Helper function to find position of a character in the Playfair matrix
function findPositionInMatrix(matrix, char) {
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            if (matrix[row][col] === char) {
                return [row, col];
            }
        }
    }
    throw new Error(`Character ${char} not found in Playfair matrix.`);
}

// 3. Monoalphabetic Cipher
function monoalphabeticEncrypt(text, key) {
    // Generate substitution alphabet from key
    const substitutionAlphabet = generateSubstitutionAlphabet(key);
    
    return text.split('').map(char => {
        // Check if character is a letter
        if (/[a-zA-Z]/.test(char)) {
            const isUpperCase = char === char.toUpperCase();
            const index = (isUpperCase ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'abcdefghijklmnopqrstuvwxyz').indexOf(char);
            
            return isUpperCase ? 
                substitutionAlphabet[index].toUpperCase() : 
                substitutionAlphabet[index].toLowerCase();
        }
        
        // Return non-alphabetic characters unchanged
        return char;
    }).join('');
}

function monoalphabeticDecrypt(text, key) {
    // Generate substitution alphabet from key
    const substitutionAlphabet = generateSubstitutionAlphabet(key);
    
    return text.split('').map(char => {
        // Check if character is a letter
        if (/[a-zA-Z]/.test(char)) {
            const isUpperCase = char === char.toUpperCase();
            const normalizedChar = char.toUpperCase();
            const index = substitutionAlphabet.indexOf(normalizedChar);
            
            return isUpperCase ? 
                'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[index] : 
                'abcdefghijklmnopqrstuvwxyz'[index];
        }
        
        // Return non-alphabetic characters unchanged
        return char;
    }).join('');
}

// Helper function to generate substitution alphabet from key
function generateSubstitutionAlphabet(key) {
    // Convert key to uppercase and remove non-alphabetic characters
    key = key.toUpperCase().replace(/[^A-Z]/g, '');
    
    // Create a set to track used characters
    const used = new Set();
    
    // Initialize the substitution alphabet
    let substitutionAlphabet = '';
    
    // First, add key characters (no duplicates)
    for (const char of key) {
        if (!used.has(char)) {
            substitutionAlphabet += char;
            used.add(char);
        }
    }
    
    // Then, add remaining alphabet characters
    for (const char of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
        if (!used.has(char)) {
            substitutionAlphabet += char;
            used.add(char);
        }
    }
    
    return substitutionAlphabet;
}

// 4. Vigenère Cipher
function vigenereEncrypt(text, key) {
    // Ensure key contains only letters
    if (!/^[a-zA-Z]+$/.test(key)) {
        throw new Error('Vigenère key must contain only letters.');
    }
    
    key = key.toUpperCase();
    let result = '';
    let keyIndex = 0;
    
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        
        // Check if character is a letter
        if (/[a-zA-Z]/.test(char)) {
            const isUpperCase = char === char.toUpperCase();
            const plainCharCode = isUpperCase ? char.charCodeAt(0) - 65 : char.charCodeAt(0) - 97;
            const keyCharCode = key.charCodeAt(keyIndex % key.length) - 65;
            
            // Apply Vigenère encryption formula: (plaintext + key) mod 26
            const encryptedCharCode = (plainCharCode + keyCharCode) % 26;
            
            result += isUpperCase ? 
                String.fromCharCode(encryptedCharCode + 65) : 
                String.fromCharCode(encryptedCharCode + 97);
            
            // Move to the next key character
            keyIndex++;
        } else {
            // Non-alphabetic characters remain unchanged
            result += char;
        }
    }
    
    return result;
}

function vigenereDecrypt(text, key) {
    // Ensure key contains only letters
    if (!/^[a-zA-Z]+$/.test(key)) {
        throw new Error('Vigenère key must contain only letters.');
    }
    
    key = key.toUpperCase();
    let result = '';
    let keyIndex = 0;
    
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        
        // Check if character is a letter
        if (/[a-zA-Z]/.test(char)) {
            const isUpperCase = char === char.toUpperCase();
            const cipherCharCode = isUpperCase ? char.charCodeAt(0) - 65 : char.charCodeAt(0) - 97;
            const keyCharCode = key.charCodeAt(keyIndex % key.length) - 65;
            
            // Apply Vigenère decryption formula: (ciphertext - key + 26) mod 26
            const decryptedCharCode = (cipherCharCode - keyCharCode + 26) % 26;
            
            result += isUpperCase ? 
                String.fromCharCode(decryptedCharCode + 65) : 
                String.fromCharCode(decryptedCharCode + 97);
            
            // Move to the next key character
            keyIndex++;
        } else {
            // Non-alphabetic characters remain unchanged
            result += char;
        }
    }
    
    return result;
}

// 5. Rail Fence Cipher
function railFenceEncrypt(text, rails) {
    if (isNaN(rails) || rails < 2) {
        throw new Error('Rail Fence cipher key must be a number greater than 1.');
    }
    
    // Remove spaces for consistent encryption
    text = text.replace(/\s/g, '');
    
    // Create the rail fence pattern
    const fence = Array(rails).fill().map(() => []);
    
    let rail = 0;
    let direction = 1; // 1 for down, -1 for up
    
    // Distribute characters into the fence pattern
    for (let i = 0; i < text.length; i++) {
        fence[rail].push(text[i]);
        
        rail += direction;
        
        // Change direction when we reach the top or bottom rail
        if (rail === 0 || rail === rails - 1) {
            direction = -direction;
        }
    }
    
    // Read off the fence pattern
    return fence.flat().join('');
}

function railFenceDecrypt(text, rails) {
    if (isNaN(rails) || rails < 2) {
        throw new Error('Rail Fence cipher key must be a number greater than 1.');
    }
    
    // Create the rail fence pattern
    const fence = Array(rails).fill().map(() => Array(text.length).fill(''));
    
    // Determine the pattern of the fence
    let rail = 0;
    let direction = 1;
    
    for (let i = 0; i < text.length; i++) {
        fence[rail][i] = '*'; // Mark positions where characters will be
        
        rail += direction;
        
        if (rail === 0 || rail === rails - 1) {
            direction = -direction;
        }
    }
    
    // Fill the fence with the ciphertext
    let index = 0;
    for (let i = 0; i < rails; i++) {
        for (let j = 0; j < text.length; j++) {
            if (fence[i][j] === '*' && index < text.length) {
                fence[i][j] = text[index++];
            }
        }
    }
    
    // Read off the fence in the original order
    let result = '';
    rail = 0;
    direction = 1;
    
    for (let i = 0; i < text.length; i++) {
        result += fence[rail][i];
        
        rail += direction;
        
        if (rail === 0 || rail === rails - 1) {
            direction = -direction;
        }
    }
    
    return result;
}

// 6. Row-Column Transposition Cipher
function rowColumnEncrypt(text, key) {
    // Ensure key contains only letters
    if (!/^[a-zA-Z]+$/.test(key)) {
        throw new Error('Row-Column Transposition key must contain only letters.');
    }
    
    // Remove spaces for consistent encryption
    text = text.replace(/\s/g, '');
    
    // Convert key to uppercase
    key = key.toUpperCase();
    
    // Determine the number of columns from the key length
    const numCols = key.length;
    
    // Calculate the number of rows needed
    const numRows = Math.ceil(text.length / numCols);
    
    // Create the grid and fill it with the plaintext
    const grid = Array(numRows).fill().map(() => Array(numCols).fill(''));
    
    let index = 0;
    for (let row = 0; row < numRows; row++) {
        for (let col = 0; col < numCols; col++) {
            if (index < text.length) {
                grid[row][col] = text[index++];
            } else {
                // Pad with 'X' if needed
                grid[row][col] = 'X';
            }
        }
    }
    
    // Determine the column order based on the key
    const keyOrder = getKeyOrder(key);
    
    // Read off the columns in the order determined by the key
    let result = '';
    for (let i = 0; i < numCols; i++) {
        const col = keyOrder.indexOf(i);
        for (let row = 0; row < numRows; row++) {
            result += grid[row][col];
        }
    }
    
    return result;
}

function rowColumnDecrypt(text, key) {
    // Ensure key contains only letters
    if (!/^[a-zA-Z]+$/.test(key)) {
        throw new Error('Row-Column Transposition key must contain only letters.');
    }
    
    // Convert key to uppercase
    key = key.toUpperCase();
    
    // Determine the number of columns from the key length
    const numCols = key.length;
    
    // Calculate the number of rows needed
    const numRows = Math.ceil(text.length / numCols);
    
    // Determine the column order based on the key
    const keyOrder = getKeyOrder(key);
    
    // Create the grid
    const grid = Array(numRows).fill().map(() => Array(numCols).fill(''));
    
    // Fill the grid column by column in the order determined by the key
    let index = 0;
    for (let i = 0; i < numCols; i++) {
        const col = keyOrder.indexOf(i);
        for (let row = 0; row < numRows; row++) {
            if (index < text.length) {
                grid[row][col] = text[index++];
            }
        }
    }
    
    // Read off the grid row by row
    let result = '';
    for (let row = 0; row < numRows; row++) {
        for (let col = 0; col < numCols; col++) {
            if (grid[row][col] !== '') {
                result += grid[row][col];
            }
        }
    }
    
    return result;
}

// Helper function to determine the order of columns based on the key
function getKeyOrder(key) {
    // Create an array of [character, index] pairs
    const pairs = key.split('').map((char, index) => [char, index]);
    
    // Sort the pairs by character
    pairs.sort((a, b) => a[0].localeCompare(b[0]));
    
    // Extract the sorted indices
    return pairs.map(pair => pair[1]);
}

// 7. SDES (Simplified DES) Implementation
function sdesEncrypt(text, key) {
    // Validate the key (must be 10 bits)
    if (!/^[01]{10}$/.test(key)) {
        throw new Error('SDES key must be a 10-bit binary number (e.g., 1010101010).');
    }
    
    // For text input, convert each character to its ASCII binary representation
    const binaryText = text.split('').map(char => {
        const binary = char.charCodeAt(0).toString(2);
        return binary.padStart(8, '0'); // Ensure 8 bits per character
    });
    
    // Generate the subkeys
    const subkeys = generateSDESSubkeys(key);
    
    // Encrypt each 8-bit block
    const encryptedBinary = binaryText.map(block => sdesEncryptBlock(block, subkeys));
    
    // Convert binary back to text
    return encryptedBinary.map(binary => {
        const decimal = parseInt(binary, 2);
        return String.fromCharCode(decimal);
    }).join('');
}

function sdesDecrypt(text, key) {
    // Validate the key (must be 10 bits)
    if (!/^[01]{10}$/.test(key)) {
        throw new Error('SDES key must be a 10-bit binary number (e.g., 1010101010).');
    }
    
    // Convert each character to its ASCII binary representation
    const binaryText = text.split('').map(char => {
        const binary = char.charCodeAt(0).toString(2);
        return binary.padStart(8, '0'); // Ensure 8 bits per character
    });
    
    // Generate the subkeys
    const subkeys = generateSDESSubkeys(key);
    
    // Decrypt each 8-bit block (use subkeys in reverse order)
    const decryptedBinary = binaryText.map(block => sdesDecryptBlock(block, subkeys));
    
    // Convert binary back to text
    return decryptedBinary.map(binary => {
        const decimal = parseInt(binary, 2);
        return String.fromCharCode(decimal);
    }).join('');
}

// Helper function to generate SDES subkeys
function generateSDESSubkeys(key) {
    // Initial permutation P10
    const P10 = [3, 5, 2, 7, 4, 10, 1, 9, 8, 6];
    
    // Permutation P8
    const P8 = [6, 3, 7, 4, 8, 5, 10, 9];
    
    // Apply P10
    let permutedKey = '';
    for (const pos of P10) {
        permutedKey += key[pos - 1];
    }
    
    // Split into two halves
    let leftHalf = permutedKey.substring(0, 5);
    let rightHalf = permutedKey.substring(5);
    
    // Left shift by 1
    leftHalf = leftHalf.substring(1) + leftHalf[0];
    rightHalf = rightHalf.substring(1) + rightHalf[0];
    
    // Combine halves
    let combined = leftHalf + rightHalf;
    
    // Apply P8 to get K1
    let K1 = '';
    for (const pos of P8) {
        K1 += combined[pos - 1];
    }
    
    // Left shift by 2
    leftHalf = leftHalf.substring(2) + leftHalf.substring(0, 2);
    rightHalf = rightHalf.substring(2) + rightHalf.substring(0, 2);
    
    // Combine halves
    combined = leftHalf + rightHalf;
    
    // Apply P8 to get K2
    let K2 = '';
    for (const pos of P8) {
        K2 += combined[pos - 1];
    }
    
    return [K1, K2];
}

// Helper function to encrypt a single 8-bit block with SDES
function sdesEncryptBlock(block, subkeys) {
    // Initial Permutation (IP)
    const IP = [2, 6, 3, 1, 4, 8, 5, 7];
    
    // Inverse Initial Permutation (IP^-1)
    const IP_INV = [4, 1, 3, 5, 7, 2, 8, 6];
    
    // Expansion Permutation (EP)
    const EP = [4, 1, 2, 3, 2, 3, 4, 1];
    
    // P4 Permutation
    const P4 = [2, 4, 3, 1];
    
    // S-Boxes
    const S0 = [
        [1, 0, 3, 2],
        [3, 2, 1, 0],
        [0, 2, 1, 3],
        [3, 1, 3, 2]
    ];
    
    const S1 = [
        [0, 1, 2, 3],
        [2, 0, 1, 3],
        [3, 0, 1, 0],
        [2, 1, 0, 3]
    ];
    
    // Apply Initial Permutation
    let permuted = '';
    for (const pos of IP) {
        permuted += block[pos - 1];
    }
    
    // Split into left and right halves
    let leftHalf = permuted.substring(0, 4);
    let rightHalf = permuted.substring(4);
    
    // First round
    // Expand right half
    let expanded = '';
    for (const pos of EP) {
        expanded += rightHalf[pos - 1];
    }
    
    // XOR with K1
    let xored = '';
    for (let i = 0; i < 8; i++) {
        xored += (expanded[i] === subkeys[0][i]) ? '0' : '1';
    }
    
    // Apply S-Boxes
    let sboxOutput = '';
    
    // S0
    let row = parseInt(xored[0] + xored[3], 2);
    let col = parseInt(xored[1] + xored[2], 2);
    let s0Output = S0[row][col].toString(2).padStart(2, '0');
    
    // S1
    row = parseInt(xored[4] + xored[7], 2);
    col = parseInt(xored[5] + xored[6], 2);
    let s1Output = S1[row][col].toString(2).padStart(2, '0');
    
    sboxOutput = s0Output + s1Output;
    
    // Apply P4
    let p4Output = '';
    for (const pos of P4) {
        p4Output += sboxOutput[pos - 1];
    }
    
    // XOR with left half
    let newRightHalf = '';
    for (let i = 0; i < 4; i++) {
        newRightHalf += (leftHalf[i] === p4Output[i]) ? '0' : '1';
    }
    
    // Swap halves for second round
    leftHalf = rightHalf;
    rightHalf = newRightHalf;
    
    // Second round
    // Expand right half
    expanded = '';
    for (const pos of EP) {
        expanded += rightHalf[pos - 1];
    }
    
    // XOR with K2
    xored = '';
    for (let i = 0; i < 8; i++) {
        xored += (expanded[i] === subkeys[1][i]) ? '0' : '1';
    }
    
    // Apply S-Boxes
    sboxOutput = '';
    
    // S0
    row = parseInt(xored[0] + xored[3], 2);
    col = parseInt(xored[1] + xored[2], 2);
    s0Output = S0[row][col].toString(2).padStart(2, '0');
    
    // S1
    row = parseInt(xored[4] + xored[7], 2);
    col = parseInt(xored[5] + xored[6], 2);
    s1Output = S1[row][col].toString(2).padStart(2, '0');
    
    sboxOutput = s0Output + s1Output;
    
    // Apply P4
    p4Output = '';
    for (const pos of P4) {
        p4Output += sboxOutput[pos - 1];
    }
    
    // XOR with left half
    newRightHalf = '';
    for (let i = 0; i < 4; i++) {
        newRightHalf += (leftHalf[i] === p4Output[i]) ? '0' : '1';
    }
    
    // No swap after the second round
    leftHalf = newRightHalf;
    
    // Combine halves (in reverse order from the swap)
    let combined = leftHalf + rightHalf;
    
    // Apply Inverse Initial Permutation
    let result = '';
    for (const pos of IP_INV) {
        result += combined[pos - 1];
    }
    
    return result;
}

// Helper function to decrypt a single 8-bit block with SDES
function sdesDecryptBlock(block, subkeys) {
    // Decryption is the same as encryption but with subkeys in reverse order
    return sdesEncryptBlock(block, [subkeys[1], subkeys[0]]);
}
