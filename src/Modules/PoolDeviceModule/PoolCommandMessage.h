#pragma once
#include "Core/ErrorCodes.h"
#include "Core/Services/ActuatorControlState.h"
#include <string.h>

// Fixed strings only, without JSON control characters or double quotes.
inline const char* poolCommandMessage(PoolRefusal reason)
{
    switch (reason) {
        case PoolRefusal::Manual: return "Commande directe indisponible. Le mode Manu doit être actif et le changement de mode terminé.";
        case PoolRefusal::Pressure: return "Sécurité pression active. Vérifiez les alarmes de filtration.";
        case PoolRefusal::LowPressure: return "Alarme de pression basse active. Vérifiez la circulation et la pression de filtration.";
        case PoolRefusal::HighPressure: return "Alarme de pression haute active. Vérifiez la pression de filtration.";
        case PoolRefusal::Freeze: return "Arrêt impossible. En mode Hiver, la protection antigel maintient la filtration.";
        case PoolRefusal::Water: return "Température de l’eau indisponible. Vérifiez la sonde.";
        case PoolRefusal::Cold: return "Eau trop froide pour démarrer l’électrolyseur. Le seuil minimal de température reste à atteindre.";
        case PoolRefusal::Heat: return "Chauffage indisponible. Une mesure récente et valide de la température de l’eau est nécessaire.";
        case PoolRefusal::Ph: return "Mesure de pH indisponible. Vérifiez la sonde pH.";
        case PoolRefusal::PhTank: return "Niveau bas signalé dans la cuve de correction pH.";
        case PoolRefusal::Tank: return "Niveau bas signalé dans la cuve de désinfectant.";
        case PoolRefusal::Orp: return "Mesure ORP indisponible. Vérifiez la sonde redox.";
        case PoolRefusal::Level: return "Niveau du bassin indisponible. Vérifiez le capteur de niveau.";
        case PoolRefusal::Full: return "Remplissage refusé. Le capteur ne signale pas de niveau bas.";
        case PoolRefusal::Timeout: return "Durée maximale de remplissage atteinte. Vérifiez le niveau et l’arrêt du remplissage.";
        case PoolRefusal::Dependency: return "Démarrage impossible. Vérifiez les équipements requis et les conditions de circulation.";
        case PoolRefusal::Filtration: return "La filtration doit être en marche et son fonctionnement confirmé sans défaut.";
        case PoolRefusal::Limit: return "Durée maximale de marche journalière atteinte pour cet équipement.";
        case PoolRefusal::Flow: return "La pompe à chaleur signale une protection de débit. Vérifiez la circulation.";
        case PoolRefusal::Disabled: return "Cet équipement est désactivé dans la configuration.";
        case PoolRefusal::Fault: return "Le pilote signale un défaut sur cet équipement.";
        case PoolRefusal::Feedback: return "Le retour d’état de l’équipement est absent ou périmé. Vérifiez la communication.";
        case PoolRefusal::Clock: return "Forçage indisponible tant que l’heure du contrôleur n’est pas synchronisée.";
        case PoolRefusal::Pending: return "Forçage indisponible tant que la sauvegarde du forçage reste en attente.";
        case PoolRefusal::Startup: return "Initialisation ou changement de mode en cours. Réessayez après la transition.";
        case PoolRefusal::Driver: return "Le pilote de cet équipement n’est pas prêt.";
        default: return nullptr;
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
    const char* message = poolCommandMessage(reason);
    if (!message) return;
    const size_t size = strlen(out);
    constexpr char prefix[] = ",\"msg\":\"";
    constexpr char suffix[] = "\"}}";
    if (size < 2 || strcmp(out + size - 2, "}}") != 0) return;
    const size_t offset = size - 2;
    if (offset + sizeof(prefix) - 1 + strlen(message) + sizeof(suffix) <= len)
        snprintf(out + offset, len - offset, "%s%s%s", prefix, message, suffix);
}
