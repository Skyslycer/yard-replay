(function () {
  window.SCOTLAND_YARD_I18N = {
    defaultLanguage: "en",
    languages: ["en", "de"],
    translations: {
      en: {
        meta: {
          pageTitle: "Scotland Yard Replay"
        },
        ui: {
          title: "SCOTLAND YARD REPLAY TERMINAL",
          manual: "ENTER THE NODE NUMBERS OF ALL PLAYED DETECTIVES AND MR. X DURING THE GAME.\nIN CASE OF A DOUBLE MOVE EXECUTED BY MR. X, ONLY ENTER THE NEW POSITION OF MR. X \nAND LEAVE THE DETECTIVE COLUMNS EMPTY.\n\nTO REPLAY, PRESS THE REPLAY BUTTON AT THE BOTTOM OF THE PAGE.\nA REPLAY FILE CAN BE EXPORTED AND LATER UPLOADED TO REPLAY OLDER GAMES AS WELL.\nYOU MAY USE THE NODE HIGHLIGHTER TO HIGHLIGHT THE DETECTIVES' STARTING NODES BEFORE THE GAME.",
          tableHeaders: {
            turn: "Turn",
            red: "Red",
            green: "Green",
            blue: "Blue",
            yellow: "Yellow",
            mrx: "Mr. X"
          },
          rowLabels: {
            start: "Start"
          },
          buttons: {
            saveReplay: "[ SAVE & REPLAY ]",
            uploadGame: "[ UPLOAD GAME ]",
            exportGame: "[ EXPORT GAME ]",
            clearTable: "[ CLEAR TABLE ]",
            nodeHighlight: "[ NODE HIGHLIGHT ]",
            nodeCapture: "[ NODE CAPTURE ]",
            play: "[ PLAY ]",
            pause: "[ PAUSE ]",
            prev: "[ PREV ]",
            next: "[ NEXT ]",
            fullscreen: "[ FULLSCREEN ]",
            minimize: "[ MINIMIZE ]",
            back: "[ BACK ]",
            ok: "[ OK ]",
            cancel: "[ CANCEL ]",
            confirm: "[ CONFIRM ]"
          },
          boardAlt: "Scotland Yard board",
          languageSwitchLabel: "Language switch",
          saveReplayDisabledTitle: "Replay requires populated nodes.json data."
        },
        status: {
          movePrefix: "MOVE",
          moveEnd: "END",
          caught: "CAUGHT",
          escaped: "ESCAPED"
        },
        messages: {
          error: "ERROR",
          confirmClearTitle: "CONFIRM CLEAR TABLE",
          confirmClearBody: "THIS WILL ERASE ALL CURRENT TABLE INPUT.\n\nPROCEED?",
          replayLocked: "REPLAY LOCKED UNTIL NODES.JSON IS DEPLOYED",
          importArray: "IMPORTED GAME MUST BE AN ARRAY",
          noUsedRows: "NO USED ROWS",
          noGameToExport: "NO GAME AVAILABLE TO EXPORT",
          nodesJsonObject: "NODES.JSON MUST CONTAIN A JSON OBJECT",
          nodesJsonInvalid: "NODES.JSON IS NOT VALID JSON",
          unableToLoadNodes: "UNABLE TO LOAD NODES.JSON ({status})",
          invalidRowObject: "INVALID ROW OBJECT AT {row}",
          invalidValue: "INVALID VALUE AT ROW {row} COLUMN {column}",
          invalidNode: "INVALID NODE {value} AT ROW {row} COLUMN {column}",
          invalidMrX: "INVALID OR MISSING MR X AT ROW {row}",
          consecutivePartialRows: "CONSECUTIVE PARTIAL ROWS AT {previousRow} AND {currentRow}",
          nonIntegerValue: "NON-INTEGER VALUE AT ROW {row} COLUMN {column}"
        }
      },
      de: {
        meta: {
          pageTitle: "Scotland Yard Replay"
        },
        ui: {
          title: "SCOTLAND YARD REPLAY TERMINAL",
          manual: "GIB DIE KNOTENNUMMERN DER DETEKTIVE UND DES MR. X AN.\nBEI EINEM DOPPELZUG MUSS LEDIGLICH DIE NEUE POSITION DES MR. X ANGEGEBEN WERDEN, DIE SPALTEN DER DETEKTIVE BLEIBEN LEER.\n\nUM DIE WIEDERGABE ZU STARTEN, DRÜCKE DEN KNOPF UNTER DER TABELLE.\nMAN KANN EINE WIEDERGABEDATEI EXPORTIEREN UND SPÄTER HOCHLADEN, UM EIN SPIEL ERNEUT WIEDERZUGEBEN.\nDER KNOTENFINDER KANN VERWENDET WERDEN, UM DIE STARKNOTEN DER DETEKTIVE SCHNELLER ZU FINDEN.",
          tableHeaders: {
            turn: "Zug",
            red: "Rot",
            green: "Grün",
            blue: "Blau",
            yellow: "Gelb",
            mrx: "Mr. X"
          },
          rowLabels: {
            start: "Anfang"
          },
          buttons: {
            saveReplay: "[ WIEDERGABE STARTEN ]",
            uploadGame: "[ SPIEL HOCHLADEN ]",
            exportGame: "[ SPIEL EXPORTIEREN ]",
            clearTable: "[ EINGABEN LEEREN ]",
            nodeHighlight: "[ KNOTEN FINDEN ]",
            nodeCapture: "[ KNOTEN ERFASSEN ]",
            play: "[ START ]",
            pause: "[ PAUSE ]",
            prev: "[ ZURÜCK ]",
            next: "[ WEITER ]",
            fullscreen: "[ VOLLBILD ]",
            minimize: "[ VOLLBILD VERLASSEN ]",
            back: "[ ZURÜCK ]",
            ok: "[ OK ]",
            cancel: "[ ABBRECHEN ]",
            confirm: "[ BESTÄTIGEN ]"
          },
          boardAlt: "Scotland Yard Spielbrett",
          languageSwitchLabel: "Sprachauswahl",
          saveReplayDisabledTitle: "Die Wiedergabe benötigt befüllte nodes.json-Daten."
        },
        status: {
          movePrefix: "ZUG",
          moveEnd: "ENDE",
          caught: "GEFASST",
          escaped: "ENTKOMMEN"
        },
        messages: {
          error: "FEHLER",
          confirmClearTitle: "TABELLE LEEREN BESTAETIGEN",
          confirmClearBody: "DADURCH WERDEN ALLE AKTUELLEN TABELLENEINGABEN GELOESCHT.\n\nFORTFAHREN?",
          replayLocked: "WIEDERGABE GESPERRT, BIS NODES.JSON BEREITSTEHT",
          importArray: "DAS IMPORTIERTE SPIEL MUSS EIN ARRAY SEIN",
          noUsedRows: "KEINE ZEILEN VERWENDET",
          noGameToExport: "KEIN SPIEL ZUM EXPORTIEREN GEFUNDEN",
          nodesJsonObject: "NODES.JSON MUSS EIN JSON-OBJEKT ENTHALTEN",
          nodesJsonInvalid: "NODES.JSON IST KEIN GÜLTIGES JSON",
          unableToLoadNodes: "NODES.JSON KANN NICHT GELADEN WERDEN ({status})",
          invalidRowObject: "UNGÜLTIGES ZEILENOBJEKT BEI {row}",
          invalidValue: "UNGÜLTIGER WERT IN ZEILE {row} SPALTE {column}",
          invalidNode: "UNGÜLTIGER KNOTEN {value} IN ZEILE {row} SPALTE {column}",
          invalidMrX: "MR. X FEHLT ODER IST UNGÜLTIG IN ZEILE {row}",
          consecutivePartialRows: "AUFEINANDERFOLGENDE DOPPELZÜGE BEI {previousRow} UND {currentRow}",
          nonIntegerValue: "NICHT-GANZZAHLIGER WERT IN ZEILE {row} SPALTE {column}"
        }
      }
    }
  };
}());
