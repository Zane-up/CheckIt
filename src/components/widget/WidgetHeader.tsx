import { tr, useI18n } from "@/i18n";
/**
 * 悬浮窗标题栏：Logo + 日期 + 快捷操作。
 * 未固定时标题栏为拖动区域；固定后移除拖动标记。
 */

import { CheckSquare, ChevronDown, ChevronUp, MoreHorizontal, PanelTop, Plus, Pin, PinOff } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/Buttons";
import { t } from "@/i18n";
import { api } from "@/services/api";
import { useAppData } from "@/hooks/useAppData";
import MoreMenu from "@/components/widget/MoreMenu";

interface WidgetHeaderProps {
  dateText: string;
  onAdd: () => void;
  onToggleCollapse: () => void;
  collapsed: boolean;
}

export default function WidgetHeader({ dateText, onAdd, onToggleCollapse, collapsed }: WidgetHeaderProps) {
  useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const {state, updateSettings} = useAppData();
  const locked = state.settings.widget_position_locked;
  const [pinBusy, setPinBusy] = useState(false);
  const [pinError, setPinError] = useState("");

  return (
    <div
      data-tauri-drag-region={locked ? undefined : true}
      className="relative flex h-[52px] shrink-0 items-center gap-2 px-3"
    >
      <div data-tauri-drag-region={locked ? undefined : true} className="flex min-w-0 flex-1 items-center gap-2">
        <div data-tauri-drag-region={locked ? undefined : true} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] shadow-sm">
          <CheckSquare size={15} className="pointer-events-none text-white" strokeWidth={2.4} />
        </div>
        <div data-tauri-drag-region={locked ? undefined : true} className="min-w-0 leading-tight">
          <div className="pointer-events-none truncate text-[13px] font-semibold tracking-wide">CheckIt</div>
          <div className="pointer-events-none text-[11.5px] text-[var(--text-secondary)]">{dateText}</div>
        </div>
      </div>

      <div className="flex items-center gap-0.5">
        <IconButton title={tr(locked ? "解除位置固定" : "固定当前位置")} aria-pressed={!!locked}
          disabled={pinBusy} className={locked ? "bg-[var(--accent-soft)] !text-[var(--accent-text)]" : ""}
          onClick={() => {
            setPinBusy(true); setPinError("");
            void updateSettings({widget_position_locked: !locked}).catch(() => setPinError(tr("固定位置失败，请重试"))).finally(() => setPinBusy(false));
          }}>
          {locked ? <PinOff size={14}/> : <Pin size={14}/>}
        </IconButton>
        <IconButton
          title={t.widget.alwaysOnTop}
          onClick={() => {
            void api.toggleAlwaysOnTop().catch((e) => console.error("切换置顶失败", e));
          }}
        >
          <PanelTop size={15} />
        </IconButton>
        <IconButton title={collapsed ? t.widget.expand : t.widget.collapse} onClick={onToggleCollapse}>
          {collapsed ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </IconButton>
        <IconButton title={t.widget.settings} onClick={() => setMenuOpen((v) => !v)}>
          <MoreHorizontal size={15} />
        </IconButton>
        <button
          type="button"
          title={t.widget.addTask}
          onClick={onAdd}
          className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] shadow-sm transition-all duration-150 hover:bg-[var(--btn-primary-hover)] hover:shadow-md active:bg-[var(--btn-primary-active)] active:scale-90"
        >
          <Plus size={16} strokeWidth={2.5} />
        </button>
      </div>

      {pinError && <p role="alert" className="absolute left-3 top-full z-50 rounded-lg bg-[var(--surface-overlay)] p-2 text-xs">{pinError}</p>}
      {menuOpen && <MoreMenu onClose={() => setMenuOpen(false)} />}
    </div>
  );
}
