import Adw from 'gi://Adw';
import Gtk from 'gi://Gtk';
import Gio from 'gi://Gio';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class DesktopNotePinPrefs extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window.set_default_size(620, 560);

        const page = new Adw.PreferencesPage({
            title: 'Desktop Note Pin',
            icon_name: 'view-pin-symbolic',
        });
        window.add(page);

        // ── Which note ─────────────────────────────────────────────────────────
        const noteGroup = new Adw.PreferencesGroup({
            title: 'Which note to pin',
            description:
                'The note whose title contains this keyword is pinned to the desktop. ' +
                'A note’s title comes from its first line, so put the keyword at the ' +
                'very start of your daily note (e.g. "📌 Todo for today").',
        });
        page.add(noteGroup);

        const keywordRow = new Adw.EntryRow({title: 'Title keyword'});
        keywordRow.set_text(settings.get_string('pin-keyword'));
        keywordRow.connect('changed',
            () => settings.set_string('pin-keyword', keywordRow.get_text()));
        noteGroup.add(keywordRow);

        const appRow = new Adw.EntryRow({title: 'App match (advanced)'});
        appRow.set_text(settings.get_string('app-match'));
        appRow.connect('changed',
            () => settings.set_string('app-match', appRow.get_text()));
        noteGroup.add(appRow);

        // ── Behaviour ──────────────────────────────────────────────────────────
        const behGroup = new Adw.PreferencesGroup({title: 'Behaviour'});
        page.add(behGroup);

        const belowRow = new Adw.SwitchRow({
            title: 'Keep below other windows',
            subtitle: 'Acts like a desktop widget — visible only when windows on top are cleared',
        });
        settings.bind('keep-below', belowRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        behGroup.add(belowRow);

        const lockRow = new Adw.SwitchRow({
            title: 'Lock position',
            subtitle: 'Off: drag the note where you want it (position is remembered). On: hold it there.',
        });
        settings.bind('lock-position', lockRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        behGroup.add(lockRow);

        // ── Position ───────────────────────────────────────────────────────────
        const posGroup = new Adw.PreferencesGroup({
            title: 'Locked position',
            description: 'Used only while "Lock position" is on. Easiest workflow: leave lock off, ' +
                'drag the note to the spot you like, then turn lock on.',
        });
        page.add(posGroup);

        const xRow = new Adw.SpinRow({
            title: 'X',
            adjustment: new Gtk.Adjustment({
                lower: 0, upper: 7680, step_increment: 10, page_increment: 100,
                value: settings.get_int('pos-x'),
            }),
        });
        settings.bind('pos-x', xRow, 'value', Gio.SettingsBindFlags.DEFAULT);
        posGroup.add(xRow);

        const yRow = new Adw.SpinRow({
            title: 'Y',
            adjustment: new Gtk.Adjustment({
                lower: 0, upper: 4320, step_increment: 10, page_increment: 100,
                value: settings.get_int('pos-y'),
            }),
        });
        settings.bind('pos-y', yRow, 'value', Gio.SettingsBindFlags.DEFAULT);
        posGroup.add(yRow);
    }
}
