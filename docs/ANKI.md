# Import CloudCert Journey cards into Anki

In CloudCert Journey, open **Export to Anki** from Results, Study Today, or a lesson. Preview the cards and choose **Download TSV**. Results can include personal notes if you select the checkbox.

## Set up the card type once

1. In Anki Desktop, select **Tools → Manage Note Types**. Add a type based on **Basic** and name it **CloudCert Journey**.
2. Open **Fields**, add a field named **ID**, and move it to position 1. Keep **Front** and **Back**. The Basic card template displays the Front and Back fields.
3. Open **File → Import** and select the TSV. Choose the **CloudCert Journey** note type and your preferred deck.
4. Map the columns to **ID**, **Front**, **Back**, and **Tags**. Use the file's tab separator and allow HTML so that source links render.
5. To refresh your cards later, import the new file with the same note type and select **Update** for existing notes. Keep the match scope set to the note type so stable IDs match across imports.

Anki handles its own review dates. Your CloudCert Journey review queue remains in the browser. Preserve the source credits when sharing cards.

See [Anki's text-file import guide](https://docs.ankiweb.net/manual/importing/text-files) for more details.
