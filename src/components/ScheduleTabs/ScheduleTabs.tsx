import { useEffect, useRef } from 'react';
import { DESKTOP_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import type { ScheduleVersion } from '../../types';
import { Icon } from '../icons/icons';
import { Tooltip } from '../Tooltip/Tooltip';
import './ScheduleTabs.css';

interface ScheduleTabsProps {
  schedules: ScheduleVersion[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
}

export function ScheduleTabs({ schedules, activeId, onSelect, onCreate }: ScheduleTabsProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const vertical = useMediaQuery(DESKTOP_QUERY) && CSS.supports('grid-template-rows', 'subgrid');

  useEffect(() => {
    scrollerRef.current
      ?.querySelector(`[data-tab-id="${activeId}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [activeId, schedules.length]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const index = schedules.findIndex((s) => s.id === activeId);
    let next = -1;
    if (e.key === (vertical ? 'ArrowDown' : 'ArrowRight')) next = (index + 1) % schedules.length;
    else if (e.key === (vertical ? 'ArrowUp' : 'ArrowLeft')) next = (index - 1 + schedules.length) % schedules.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = schedules.length - 1;
    if (next === -1) return;
    e.preventDefault();
    onSelect(schedules[next].id);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-tab-id="${schedules[next].id}"]`)?.focus();
  };

  return (
    <nav className="tabs" aria-label="Schedules" data-tour="tabs">
      <h2 className="tabs__heading">Your schedules</h2>
      <Tooltip text="New schedule" className="tabs__new-anchor">
        <button type="button" className="tabs__new" onClick={onCreate} aria-label="New schedule">
          <Icon name="add" />
          <span className="tabs__new-label">New schedule</span>
        </button>
      </Tooltip>
      <div
        ref={scrollerRef}
        className="tabs__scroller"
        role="tablist"
        aria-label="Schedule versions"
        aria-orientation={vertical ? 'vertical' : undefined}
        onKeyDown={onKeyDown}
      >
        {schedules.map((schedule) => {
          const selected = schedule.id === activeId;
          return (
            <button
              key={schedule.id}
              type="button"
              role="tab"
              data-tab-id={schedule.id}
              aria-selected={selected}
              aria-controls="schedule-panel"
              tabIndex={selected ? 0 : -1}
              className="tabs__tab"
              onClick={() => onSelect(schedule.id)}
            >
              {schedule.name || 'Untitled'}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
