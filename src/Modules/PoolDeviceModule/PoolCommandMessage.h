#pragma once
#include "Core/ErrorCodes.h"
#include "Core/Services/ActuatorControlState.h"
#include <string.h>

// Fixed strings only, without JSON control characters or double quotes.
struct PoolCommandText {
    const char* message;
    const char* compact;
};

inline PoolCommandText poolCommandMessage(PoolRefusal reason)
{
    switch (reason) {
        case PoolRefusal::Manual: return {"Le pilotage manuel est indisponible.", "Manu indisponible"};
        case PoolRefusal::AutoMode: return {"Mode Auto actif. Cet interrupteur fonctionne uniquement en mode Manu.", "Mode Auto actif"};
        case PoolRefusal::WinterMode: return {"Mode Hiver actif. Cet interrupteur fonctionne uniquement en mode Manu.", "Mode Hiver actif"};
        case PoolRefusal::ModeInit: return {"Le contrôleur initialise le mode de fonctionnement.", "Mode en preparation"};
        case PoolRefusal::ControlInit: return {"Le contrôleur initialise les équipements.", "Demarrage en cours"};
        case PoolRefusal::ModeChange: return {"Le changement de mode est encore en cours.", "Changement de mode"};
        case PoolRefusal::PhChange: return {"Le réglage de la correction pH est en cours d’application.", "Reglage pH en cours"};
        case PoolRefusal::DisinfectionChange: return {"Le changement de désinfection est en cours d’application.", "Reglage desinfect."};
        case PoolRefusal::Pressure: return {"Sécurité pression active. Vérifiez les alarmes de filtration.", "Alarme pression"};
        case PoolRefusal::LowPressure: return {"Alarme de pression basse active. Vérifiez la circulation et la pression de filtration.", "Pression trop basse"};
        case PoolRefusal::HighPressure: return {"Alarme de pression haute active. Vérifiez la pression de filtration.", "Pression trop haute"};
        case PoolRefusal::Freeze: return {"Arrêt impossible. En mode Hiver, la protection antigel maintient la filtration.", "Antigel actif"};
        case PoolRefusal::Water: return {"Température de l’eau indisponible. Vérifiez la sonde.", "Mesure eau absente"};
        case PoolRefusal::Cold: return {"Eau trop froide pour démarrer l’électrolyseur. Le seuil minimal de température reste à atteindre.", "Eau trop froide"};
        case PoolRefusal::Heat: return {"Chauffage indisponible. Une mesure récente et valide de la température de l’eau est nécessaire.", "Mesure eau invalide"};
        case PoolRefusal::Ph: return {"Mesure de pH indisponible. Vérifiez la sonde pH.", "Mesure pH absente"};
        case PoolRefusal::PhTank: return {"Niveau bas signalé dans la cuve de correction pH.", "Cuve pH basse"};
        case PoolRefusal::Tank: return {"Niveau bas signalé dans la cuve de désinfectant.", "Desinfectant bas"};
        case PoolRefusal::Orp: return {"Mesure ORP indisponible. Vérifiez la sonde redox.", "Mesure ORP absente"};
        case PoolRefusal::Level: return {"Niveau du bassin indisponible. Vérifiez le capteur de niveau.", "Niveau inconnu"};
        case PoolRefusal::Full: return {"Remplissage refusé. Le capteur ne signale pas de niveau bas.", "Niveau suffisant"};
        case PoolRefusal::Timeout: return {"Durée maximale de remplissage atteinte. Vérifiez le niveau et l’arrêt du remplissage.", "Duree max atteinte"};
        case PoolRefusal::Dependency: return {"Démarrage impossible. Vérifiez les équipements requis et les conditions de circulation.", "Dependance absente"};
        case PoolRefusal::Filtration: return {"La filtration doit être en marche et son fonctionnement confirmé sans défaut.", "Filtration non prete"};
        case PoolRefusal::Limit: return {"Durée maximale de marche journalière atteinte pour cet équipement.", "Limite du jour"};
        case PoolRefusal::Flow: return {"La pompe à chaleur signale une protection de débit. Vérifiez la circulation.", "Defaut de debit"};
        case PoolRefusal::Disabled: return {"Cet équipement est désactivé dans la configuration.", "Appareil desactive"};
        case PoolRefusal::Fault: return {"Le pilote signale un défaut sur cet équipement.", "Defaut appareil"};
        case PoolRefusal::Feedback: return {"Le retour d’état de l’équipement est absent ou périmé. Vérifiez la communication.", "Etat non confirme"};
        case PoolRefusal::Clock: return {"Forçage indisponible tant que l’heure du contrôleur n’est pas synchronisée.", "Heure non synchro"};
        case PoolRefusal::Pending: return {"Forçage indisponible tant que la sauvegarde du forçage reste en attente.", "Sauvegarde en cours"};
        case PoolRefusal::Startup: return {"Initialisation ou changement de mode en cours. Réessayez après la transition.", "Transition en cours"};
        case PoolRefusal::Driver: return {"Le pilote de cet équipement n’est pas prêt.", "Pilote non pret"};
        default: return {};
    }
}

// Preserve the original error envelope for small command buffers.
inline void writePoolRefusal(char* out, size_t len, ErrorCode code, const char* where,
                             PoolRefusal reason, const uint8_t* slot = nullptr)
{
    const bool ok = slot ? writeErrorJsonWithSlot(out, len, code, where, *slot)
                         : writeErrorJson(out, len, code, where);
    if (!ok) {
        if (out && len) snprintf(out, len, "{\"ok\":false}");
        return;
    }
    const auto text = poolCommandMessage(reason);
    const char* message = text.message;
    if (!message) return;
    const size_t size = strlen(out);
    constexpr char prefix[] = ",\"msg\":\"";
    constexpr char suffix[] = "\"}}";
    if (size < 2 || strcmp(out + size - 2, "}}") != 0) return;
    const size_t offset = size - 2;
    // Keep the full Web explanation first. Never truncate either string.
    constexpr char middle[] = "\",\"compact\":\"";
    const size_t fullSize = offset + sizeof(prefix) - 1 + strlen(message) + sizeof(suffix);
    if (fullSize + sizeof(middle) - 1 + strlen(text.compact) <= len)
        snprintf(out + offset, len - offset, "%s%s%s%s%s", prefix, message, middle, text.compact, suffix);
    else if (fullSize <= len)
        snprintf(out + offset, len - offset, "%s%s%s", prefix, message, suffix);
}
