import { tr, useI18n } from "@/i18n";
/**
 * 悬浮窗任务列表：显示最近即将截止的任务，支持滚动。
 * 列表项为共享的 TaskListItem（管理窗口复用）。
 */

import { useLayoutEffect, useRef, useState } from "react";
import { Inbox } from "lucide-react";
import type { Task } from "@/types";
import { t } from "@/i18n";
import TaskListItem from "@/components/shared/TaskListItem";

interface TaskListProps {
  tasks: Task[];
  displayCount: number;
  now: number;
}

export default function TaskList({ tasks, displayCount, now }: TaskListProps) {
  useI18n();
  const viewport = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const [capacity, setCapacity] = useState(0);
  const firstId = tasks[0]?.id;
  useLayoutEffect(() => {
    const box = viewport.current;
    const rows = list.current;
    const row = rows?.firstElementChild;
    const more = hint.current;
    if (!box || !rows || !row || !more) return;

    // 紧凑任务均为单行。最后一行可以复用剩余数量提示的空间。
    const measure = () => {
      const style = getComputedStyle(rows);
      const gap = parseFloat(style.rowGap) || 0;
      const step = row.getBoundingClientRect().height + gap;
      if (!step) return;
      const space = box.getBoundingClientRect().height - (parseFloat(style.paddingBottom) || 0) + gap;
      const count = space >= tasks.length * step
        ? tasks.length
        : Math.floor((space - more.getBoundingClientRect().height) / step);
      setCapacity(Math.max(0, count));
    };
    const observer = new ResizeObserver(measure);
    [box, row, more].forEach((element) => observer.observe(element));
    measure();
    return () => observer.disconnect();
  }, [firstId, tasks.length]);
  const shown = tasks.slice(0, Math.max(1, displayCount, capacity));

  return (
    <div ref={viewport} className="relative min-h-0 flex-1 overflow-y-auto px-3">
      {shown.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-1.5 py-6 text-center">
          <Inbox size={26} className="text-[var(--text-secondary)]" strokeWidth={1.5} />
          <div className="text-[13px] text-[var(--text-secondary)]">{t.widget.empty}</div>
          <div className="text-[12px] text-[var(--text-muted)]">{t.widget.emptyHint}</div>
        </div>
      ) : (
        <ul ref={list} className="flex flex-col gap-1 pb-1">
          {shown.map((task) => (
            <TaskListItem key={task.id} task={task} now={now} compact />
          ))}
        </ul>
      )}
      {tasks.length > 0 && (
        <div ref={hint} className={`pb-1.5 pt-0.5 text-center text-[11px] text-[var(--text-secondary)] ${tasks.length === shown.length ? "invisible absolute top-0" : ""}`}>
          {tasks.length > shown.length ? tr("还有 {0} 个任务", tasks.length - shown.length) : "\u00a0"}
        </div>
      )}
    </div>
  );
}
