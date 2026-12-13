import {fireEvent,render,screen,waitFor} from "@testing-library/react";
import {beforeEach,it,expect,vi} from "vitest";
const mocks=vi.hoisted(()=>({locked:false,save:vi.fn()}));
vi.mock("@/hooks/useAppData",()=>({useAppData:()=>({state:{settings:{widget_position_locked:mocks.locked}},updateSettings:mocks.save})}));
vi.mock("../MoreMenu",()=>({default:()=>null}));
import WidgetHeader from "../WidgetHeader";
beforeEach(()=>{mocks.locked=false;mocks.save.mockReset().mockResolvedValue(undefined);});
it("图钉只修改位置锁；锁定后移除所有标题栏拖动区域",async()=>{
  const props={dateText:"12月13日",onAdd:vi.fn(),onToggleCollapse:vi.fn(),collapsed:false};
  const {container,rerender}=render(<WidgetHeader {...props}/>);
  expect(container.querySelector('[data-tauri-drag-region]')).toBeTruthy();
  fireEvent.click(screen.getByRole("button",{name:"固定当前位置"}));
  await waitFor(()=>expect(mocks.save).toHaveBeenCalledWith({widget_position_locked:true}));
  mocks.locked=true;rerender(<WidgetHeader {...props}/>);
  expect(container.querySelector('[data-tauri-drag-region]')).toBeNull();
  fireEvent.click(screen.getByRole("button",{name:"解除位置固定"}));
  await waitFor(()=>expect(mocks.save).toHaveBeenLastCalledWith({widget_position_locked:false}));
});
it("保存失败明确显示错误，允许重试",async()=>{
  mocks.save.mockRejectedValueOnce(new Error("failed"));
  render(<WidgetHeader dateText="12月13日" onAdd={()=>{}} onToggleCollapse={()=>{}} collapsed={false}/>);
  fireEvent.click(screen.getByRole("button",{name:"固定当前位置"}));
  expect((await screen.findByRole("alert")).textContent).toContain("固定位置失败");
});
