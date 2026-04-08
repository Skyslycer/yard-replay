(function () {
  window.SCOTLAND_YARD_I18N = {
    defaultLanguage: "en",
    languages: ["en", "de"],
    translations: {
      en: {
        meta: {
          pageTitle: "Scotland Yard Replay",
          capturePageTitle: "Scotland Yard Node Capture",
          highlightPageTitle: "Scotland Yard Node Highlight"
        },
        ui: {
          title: "SCOTLAND YARD REPLAY",
          manual: "ENTER THE NODE NUMBERS OF ALL PLAYED DETECTIVES AND MR. X DURING THE GAME.\nIN CASE OF A DOUBLE MOVE EXECUTED BY MR. X, ONLY ENTER THE NEW POSITION OF MR. X \nAND LEAVE THE DETECTIVE COLUMNS EMPTY.\n\nTO START THE REPLAY, PRESS THE SAVE & REPLAY BUTTON.\nA REPLAY FILE CAN BE EXPORTED AND LATER UPLOADED TO REPLAY OLDER GAMES AS WELL.\nYOU MAY USE THE NODE HIGHLIGHTER TO HIGHLIGHT THE DETECTIVES' STARTING NODES BEFORE THE GAME.",
          labels: {
            turn: "Turn"
          },
          playerNames: {
            red: "Red",
            green: "Green",
            blue: "Blue",
            yellow: "Yellow",
            mrx: "Mr. X"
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
        capture: {
          title: "NODE CAPTURE",
          manual: "CLICK THE BOARD TO RECORD THE NEXT NODE IN SEQUENCE.\nEXPORT THE RESULTING JSON AND DEPLOY IT AS NODES.JSON.",
          nextNode: "NEXT NODE: {node}",
          buttons: {
            back: "[ BACK ]",
            undo: "[ UNDO ]",
            clear: "[ CLEAR ]",
            exportJson: "[ EXPORT JSON ]"
          },
          boardAlt: "Scotland Yard board for node capture"
        },
        highlight: {
          title: "NODE HIGHLIGHT",
          buttons: {
            back: "[ BACK ]"
          },
          boardAlt: "Scotland Yard board for node highlight"
        },
        warnings: {
          viewport: {
            title: "SCREEN SPACE WARNING",
            body: "THIS SITE IS BUILT FOR LAPTOPS OR TABLETS WITH MORE SCREEN SPACE.\n\nIT MAY BE HARD TO USE ON YOUR CURRENT DEVICE OR WINDOW SIZE.",
            dismiss: "[ CONTINUE ANYWAY ]"
          }
        },
        status: {
          start: "Start",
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
          pageTitle: "Scotland Yard Replay",
          capturePageTitle: "Scotland Yard Knotenerfassung",
          highlightPageTitle: "Scotland Yard Knotenfinder"
        },
        ui: {
          title: "SCOTLAND YARD REPLAY",
          manual: "GIB DIE KNOTENNUMMERN DER DETEKTIVE UND DES MR. X AN.\nBEI EINEM DOPPELZUG MUSS LEDIGLICH DIE NEUE POSITION DES MR. X ANGEGEBEN WERDEN, DIE SPALTEN DER DETEKTIVE BLEIBEN LEER.\n\nUM DIE WIEDERGABE ZU STARTEN, DRÜCKE DEN KNOPF OBERHALB DER TABELLE.\nMAN KANN EINE WIEDERGABEDATEI EXPORTIEREN UND SPÄTER HOCHLADEN, UM EIN SPIEL ERNEUT WIEDERZUGEBEN.\nDER KNOTENFINDER KANN VERWENDET WERDEN, UM DIE STARTNOTEN DER DETEKTIVE VOR DEM SPIEL SCHNELLER ZU FINDEN.",
          labels: {
            turn: "Zug"
          },
          playerNames: {
            red: "Rot",
            green: "Grün",
            blue: "Blau",
            yellow: "Gelb",
            mrx: "Mr. X"
          },
          buttons: {
            saveReplay: "[ WIEDERGABE STARTEN ]",
            uploadGame: "[ SPIEL HOCHLADEN ]",
            exportGame: "[ SPIEL EXPORTIEREN ]",
            clearTable: "[ EINGABEN LÖSCHEN ]",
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
        capture: {
          title: "KNOTEN ERFASSEN",
          manual: "KLICKE AUF DAS DEN KNOTEN, UM DIE POSITIONEN DER REIHE NACH ZU SPEICHERN.\nEXPORTIERE DIE DATEI UND STELLE ES ALS NODES.JSON BEREIT.",
          nextNode: "NÄCHSTER KNOTEN: {node}",
          buttons: {
            back: "[ ZURÜCK ]",
            undo: "[ RÜCKGÄNGIG ]",
            clear: "[ EINGABEN LÖSCHEN ]",
            exportJson: "[ DATEI EXPORTIEREN ]"
          },
          boardAlt: "Scotland Yard Spielbrett für Knotenerfassung"
        },
        highlight: {
          title: "KNOTEN FINDEN",
          buttons: {
            back: "[ ZURÜCK ]"
          },
          boardAlt: "Scotland Yard Spielbrett für Knotenfinder"
        },
        warnings: {
          viewport: {
            title: "WARNUNG ZUR BILDSCHIRMGRÖSSE",
            body: "DIESE SEITE IST FÜR LAPTOPS ODER TABLETS MIT MEHR BILDSCHIRMFLÄCHE GEDACHT.\n\nAUF DEINEM AKTUELLEN GERÄT ODER BEI DIESER FENSTERGRÖSSE KANN DIE NUTZUNG SCHWIERIG SEIN.",
            dismiss: "[ TROTZDEM FORTFAHREN ]"
          }
        },
        status: {
          start: "Anfang",
          movePrefix: "ZUG",
          moveEnd: "ENDE",
          caught: "GEFASST",
          escaped: "ENTKOMMEN"
        },
        messages: {
          error: "FEHLER",
          confirmClearTitle: "EINGABEN LÖSCHEN BESTÄTIGEN",
          confirmClearBody: "DADURCH WERDEN ALLE AKTUELLEN EINGABEN GELÖSCHT.\n\nFORTFAHREN?",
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
