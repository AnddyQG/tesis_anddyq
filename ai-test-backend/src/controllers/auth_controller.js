import jwt from 'jsonwebtoken';
import { User } from '../models/user_model.js';

// Registro de usuario
export const register = async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // Verifica si ya existe el usuario
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'El nombre de usuario ya existe' });
    }

    // Crea y guarda el usuario (sin hashear )
    const user = new User({ username, password, role });
    await user.save();

    res.status(201).json({ success: true, message: 'Usuario registrado correctamente' });
  } catch (error) {
    console.error('Error en registro:', error.message);
    res.status(500).json({ success: false, message: 'Error al registrar usuario' });
  }
};

// Login
export const login = async (req, res) => {
  try {
    console.log('🟡 BODY RECIBIDO:', req.body);

    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      console.log('🔴 Usuario no encontrado');
      return res.status(400).json({ success: false, message: 'Credenciales inválidas' });
    }

    console.log('🟢 Contraseña original (sin hash):', password);
    console.log('🔐 Contraseña hasheada en BD:', user.password);

    const isMatch = await user.comparePassword(password);
    console.log('🔵 Contraseña coincide:', isMatch);

    if (!isMatch) {
      console.log('🔴 Contraseña incorrecta');
      return res.status(400).json({ success: false, message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log('🟢 Login exitoso');
    res.json({
      success: true,
      token,
      user: { id: user._id, username: user.username, role: user.role },
    });

  } catch (error) {
    console.error('Error en login:', error.message);
    res.status(500).json({ success: false, message: 'Error al iniciar sesión' });
  }
};
