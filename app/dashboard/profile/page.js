"use client";

import { useState } from "react";

export default function ProfilePage() {
  const [user, setUser] = useState({
    name: "Dr. Ahmed Ali",
    email: "ahmed.ali@hospital.com",
    role: "Pathologiste",
    avatar: "https://i.pravatar.cc/150?img=3",
    bio: "Pathologiste avec 10 ans d'expérience, spécialisé en histopathologie. Passionné par l'amélioration du diagnostic et la recherche médicale.",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState({ type: "", text: "" });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // Validation du mot de passe
  const validatePassword = () => {
    if (!password.currentPassword) {
      setMessage({ type: "error", text: "Veuillez entrer votre mot de passe actuel" });
      return false;
    }
    if (!password.newPassword) {
      setMessage({ type: "error", text: "Veuillez entrer un nouveau mot de passe" });
      return false;
    }
    if (password.newPassword.length < 8) {
      setMessage({ type: "error", text: "Le mot de passe doit contenir au minimum 8 caractères" });
      return false;
    }
    if (password.newPassword !== password.confirmPassword) {
      setMessage({ type: "error", text: "Les mots de passe ne correspondent pas" });
      return false;
    }
    if (password.currentPassword === password.newPassword) {
      setMessage({ type: "error", text: "Le nouveau mot de passe doit être différent de l'ancien" });
      return false;
    }
    return true;
  };

  const handleSaveProfile = () => {
    setMessage({ type: "success", text: "Profil mis à jour avec succès!" });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  const handleChangePassword = () => {
    if (!validatePassword()) return;

    setMessage({ type: "success", text: "Mot de passe changé avec succès!" });
    setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setShowPasswordForm(false);
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-700">Mon Profil</h1>

      {/* MESSAGE DE FEEDBACK */}
      {message.text && (
        <div
          className={`mb-4 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-blue-100 text-green-800 border border-blue-200"
              : "bg-blue-50 text-blue-700 border border-blue-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* SECTION INFORMATIONS PERSONNELLES */}
      <div className="bg-white p-6 rounded-xl shadow mb-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Informations Personnelles</h2>

        {/* AVATAR */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 bg-blue-600 text-white flex items-center justify-center rounded-full text-xl font-bold">
            {user.name.charAt(0)}
          </div>

          <div>
            <h3 className="text-xl font-semibold text-gray-700">{user.name}</h3>
            <p className="text-gray-600">{user.role}</p>
          </div>
        </div>

        {/* FORMULAIRE INFORMATIONS */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Nom</label>
            <input
              type="text"
              value={user.name}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg mt-1 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={user.email}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg mt-1 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Rôle</label>
            <input
              type="text"
              value={user.role}
              disabled
              className="w-full p-3 border border-gray-300 rounded-lg mt-1 bg-gray-100 text-gray-700 cursor-not-allowed"
            />
          </div>
        </div>

        {/* BOUTON ENREGISTRER */}
        <div className="flex justify-end mt-6">
          <button
            onClick={handleSaveProfile}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition duration-200 font-medium"
          >
            Enregistrer
          </button>
        </div>
      </div>

      {/* SECTION SÉCURITÉ - MOT DE PASSE */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Sécurité</h2>

        {!showPasswordForm ? (
          <button
            onClick={() => setShowPasswordForm(true)}
            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition duration-200 font-medium"
          >
            Changer le mot de passe
          </button>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Mot de passe actuel</label>
              <input
                type="password"
                value={password.currentPassword}
                onChange={(e) =>
                  setPassword({ ...password, currentPassword: e.target.value })
                }
                placeholder="Entrez votre mot de passe actuel"
                className="w-full p-3 border border-gray-300 rounded-lg mt-1 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Nouveau mot de passe</label>
              <input
                type="password"
                value={password.newPassword}
                onChange={(e) =>
                  setPassword({ ...password, newPassword: e.target.value })
                }
                placeholder="Entrez un nouveau mot de passe (min. 8 caractères)"
                className="w-full p-3 border border-gray-300 rounded-lg mt-1 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Confirmer le mot de passe</label>
              <input
                type="password"
                value={password.confirmPassword}
                onChange={(e) =>
                  setPassword({ ...password, confirmPassword: e.target.value })
                }
                placeholder="Confirmez votre nouveau mot de passe"
                className="w-full p-3 border border-gray-300 rounded-lg mt-1 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            {/* BOUTONS D'ACTION */}
            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => {
                  setShowPasswordForm(false);
                  setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
                  setMessage({ type: "", text: "" });
                }}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition duration-200 font-medium"
              >
                Annuler
              </button>
              <button
                onClick={handleChangePassword}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition duration-200 font-medium"
              >
                Changer le mot de passe
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}