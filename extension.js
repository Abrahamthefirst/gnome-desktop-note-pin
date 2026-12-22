import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

// Pins exactly one Sticky Notes window to the desktop. The pinned note is
// identified by a keyword in its window title (which the app derives from the
// note's first line). It is made sticky (all workspaces), kept below every
// other window, and optionally locked to a fixed position. Every other note
// window is left completely untouched.
export default class DesktopNotePin extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._tracked = new Map();  // MetaWindow -> [signal ids we attached to track it]
        this._pinned = new Map();   // MetaWindow -> {raisedId, posId}
        this._applyingPos = false;  // guard so our own move_frame doesn't recurse

        this._createdId = global.display.connect('window-created',
            (_d, win) => this._track(win));

        for (const actor of global.get_window_actors())
            this._track(actor.meta_window);

        // Any setting change (keyword, keep-below, lock) → re-pin cleanly.
        // pos-x/pos-y are written by us while unlocked; ignore those to avoid churn.
        this._settingsId = this._settings.connect('changed', (_s, key) => {
            if (key === 'pos-x' || key === 'pos-y')
                return;
            this._repinAll();
        });
    }

    disable() {
        if (this._createdId) {
            global.display.disconnect(this._createdId);
            this._createdId = null;
        }
        if (this._settingsId) {
            this._settings.disconnect(this._settingsId);
            this._settingsId = null;
        }
        for (const win of [...this._tracked.keys()])
            this._untrack(win);

        this._tracked = null;
        this._pinned = null;
        this._settings = null;
    }

    _isNoteApp(win) {
        const match = this._settings.get_string('app-match').toLowerCase();
        if (!match)
            return false;
        const wc = (win.get_wm_class() || '').toLowerCase();
        const sandbox = (win.get_sandboxed_app_id?.() || '').toLowerCase();
        return wc.includes(match) || sandbox.includes(match);
    }

    _shouldPin(win) {
        if (win.get_window_type?.() !== undefined &&
            win.window_type !== 0 /* Meta.WindowType.NORMAL */ )
            return false;
        if (!this._isNoteApp(win))
            return false;
        const keyword = this._settings.get_string('pin-keyword');
        if (!keyword)
            return false;
        return (win.get_title() || '').includes(keyword);
    }

    _track(win) {
        if (!win || this._tracked.has(win))
            return;
        const ids = [
            win.connect('notify::wm-class', () => this._evaluate(win)),
            win.connect('notify::title', () => this._evaluate(win)),
            win.connect('unmanaged', () => this._untrack(win)),
        ];
        this._tracked.set(win, ids);
        this._evaluate(win);
    }

    _untrack(win) {
        const ids = this._tracked.get(win);
        if (ids) {
            for (const id of ids)
                win.disconnect(id);
            this._tracked.delete(win);
        }
        if (this._pinned.has(win))
            this._unpin(win);
    }

    _evaluate(win) {
        const want = this._shouldPin(win);
        const have = this._pinned.has(win);
        if (want && !have)
            this._pin(win);
        else if (!want && have)
            this._unpin(win);
        else if (want && have)
            this._applyPosition(win);
    }

    _repinAll() {
        for (const win of [...this._pinned.keys()])
            this._unpin(win);
        for (const win of [...this._tracked.keys()])
            this._evaluate(win);
    }

    _pin(win) {
        win.stick();  // visible on every workspace

        let raisedId = 0;
        if (this._settings.get_boolean('keep-below')) {
            win.lower();
            raisedId = win.connect('raised', () => win.lower());
        }
        const posId = win.connect('position-changed', () => this._onPosChanged(win));

        this._pinned.set(win, {raisedId, posId});
        this._applyPosition(win);
    }

    _unpin(win) {
        const h = this._pinned.get(win);
        if (!h)
            return;
        if (h.raisedId)
            win.disconnect(h.raisedId);
        if (h.posId)
            win.disconnect(h.posId);
        this._pinned.delete(win);
        if (win.is_on_all_workspaces?.())
            win.unstick();
    }

    _applyPosition(win) {
        if (!this._settings.get_boolean('lock-position'))
            return;
        const x = this._settings.get_int('pos-x');
        const y = this._settings.get_int('pos-y');
        const r = win.get_frame_rect();
        if (r.x === x && r.y === y)
            return;
        this._applyingPos = true;
        win.move_frame(true, x, y);
        this._applyingPos = false;
    }

    _onPosChanged(win) {
        if (this._applyingPos)
            return;
        if (this._settings.get_boolean('lock-position')) {
            this._applyPosition(win);  // user/app moved it — snap back
        } else {
            // Unlocked: remember where the user dragged it, so it can be locked there later.
            const r = win.get_frame_rect();
            this._settings.set_int('pos-x', r.x);
            this._settings.set_int('pos-y', r.y);
        }
    }
}
