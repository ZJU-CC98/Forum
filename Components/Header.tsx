// A '.tsx' file enables JSX support in the TypeScript compiler,
// for more information see the following page on the TypeScript wiki:
// https://github.com/Microsoft/TypeScript/wiki/JSX

import * as React from "react";
import * as Utility from "../Utility";
import { AppState, UserInfo } from "../States/AppState";
import * as $ from "jquery";
import { connect } from "react-redux";
import { Actions, RootState } from "../Store";
import { Link, withRouter, Route } from "react-router-dom";
import { refreshCurrentUserInfo } from "../AsyncActions/UserCenter";
import { refreshCurrentMessageCount } from "../AsyncActions/Message";
import { MessageInfo } from "../Reducers/Message";
import { changeUserInfoVisible } from "../Actions/UserCenter";
import { Icon } from "antd";

type props = {
  isLogOn: boolean;
  userInfo: UserInfo;
  logOff: () => void;
  reLogOn: (userInfo: UserInfo) => void;
  refreshCurrentMessageCount: () => void;
  refreshUserInfo: () => void;
  changeUserInfoVisible: (visible: boolean) => void;
  messageCount: MessageInfo;
  showCardUser: boolean;
};

type state = {
  hoverElement: string;
  // showCardUser: boolean;
};

class DropDownConnect extends React.Component<props, state> {
  //顶部条的下拉菜单组件
  constructor(props) {
    super(props);
    this.state = {
      hoverElement: null,
      // showCardUser: true,
    };
  }

  componentDidMount() {
    /**
     * 同步不同窗口的登陆信息
     */
    window.addEventListener("storage", (e) => {
      if (e.key === "userInfo") {
        if (e.oldValue && e.newValue) {
          const oldvalue = JSON.parse(e.oldValue.slice(4));
          const newvalue = JSON.parse(e.newValue.slice(4));
          debugger;
          oldvalue["lastLogOnTime"] = newvalue["lastLogOnTime"] = undefined;
          if (JSON.stringify(oldvalue) === JSON.stringify(newvalue)) return;
        }
        // if (e.oldValue === e.newValue) return;
        if (e.newValue) {
          //如果用户在其他页面重新登陆
          this.props.reLogOn(JSON.parse(e.newValue.slice(4)));
        } else {
          //如果用户在其他页面注销
          this.props.logOff();
        }
      }
    });

    /**
     * 同步是否前端隐藏用户信息
     */
    window.addEventListener("storage", (e) => {
      if (e.key === "showCardUser") {
        if (e.oldValue === e.newValue) return;
        if (e.newValue) {
          let showCardUser = Utility.getLocalStorage("showCardUser") === "true";
          this.props.changeUserInfoVisible(showCardUser);
        }
      }
    })


    //组件加载时也读取一下隐藏用户信息的状态
    let temp = Utility.getLocalStorage("showCardUser");
    let showCardUser = temp === 'false' ? false : true;
    this.props.changeUserInfoVisible(showCardUser);



    if (Utility.isLogOn()) {
      this.props.refreshCurrentMessageCount();
    }

    //每天刷新一次用户信息
    if (
      Utility.isLogOn() &&
      !Utility.getLocalStorage("shouldNotRefreshUserInfo")
    ) {
      this.props.refreshUserInfo();
      Utility.setLocalStorage("shouldNotRefreshUserInfo", true, 86400);
    }
  }

  logOff() {
    this.handleMouseEvent("mouseout", "userName");
    Utility.removeLocalStorage("accessToken");
    Utility.removeLocalStorage("refresh_token");
    Utility.removeLocalStorage("userInfo");
    Utility.removeLocalStorage("usePWA");
    Utility.removeLocalStorage("showCardUser");
    Utility.removeStorage("all");
    Utility.changeTheme(0);
    this.props.logOff(); //更新redux中的状态
    window.location.href = '/';
  }

  // componentWillReceiveProps(nextProps: Readonly<props>, nextContext: any): void {
  //     console.log("nextProps",nextProps);
  // }


  handleMouseEvent(type, className) {
    switch (type) {
      case "mouseover": {
        this.setState({
          hoverElement: className,
        });
        break;
      }
      case "mouseout": {
        this.setState({
          hoverElement: null,
        });
        break;
      }
    }
  }

  render() {
    if (this.props.isLogOn) {
      const totalCount =
        this.props.messageCount.atCount +
        this.props.messageCount.messageCount +
        this.props.messageCount.replyCount +
        this.props.messageCount.systemCount;

      const style = {
        display: "block",
        transitionDuration: ".2s",
        height: "0px",
      };
      //全站管理选项
      let admin =
        this.props.userInfo.privilege === "管理员" ? (
          <Link to="/sitemanage" style={{ color: "#fff" }}>
            <li>全站管理</li>
          </Link>
        ) : null;
      //用户中心下拉列表
      let userCenterClassName = "topBarUserCenter";
      if (location.pathname === "/") {
        userCenterClassName = "topBarUserCenter-mainPage";
      }
      //消息中心下拉列表
      let MessageClassName = "topBarMessageDetails";
      if (location.pathname === "/") {
        MessageClassName = "topBarMessageDetails-mainPage";
      }

      //获取签到状态
      let signinInfo = "签到";
      let userInfo = Utility.getMyInfo();
      // console.log(`in Header: `);
      // console.log(userInfo);
      if (userInfo && Utility.getLocalStorage(`signin_${userInfo.id}`)) {
        signinInfo = "已签到";
      }
      return (
        <div className="topBarRight">
          <div className="topBarUserInfo">
            <div
              className="topBarMessage"
              id="userMessage"
              onMouseOut={(e) => {
                this.handleMouseEvent(e.type, "message");
              }}
              onMouseOver={(e) => {
                this.handleMouseEvent(e.type, "message");
              }}
            >
              <Link to="/message/response" className="messageTopBar">
                <div className="topBarBell">
                  {" "}
                  <i className="fa fa-bell-o" />
                </div>
                {totalCount ? (
                  <div className="message-counter" id="unreadCount-totalCount">
                    {totalCount}
                  </div>
                ) : null}
              </Link>
            </div>
            <div
              className="topBarUserImg"
              onMouseOut={(e) => {
                this.handleMouseEvent(e.type, "userName");
              }}
              onMouseOver={(e) => {
                this.handleMouseEvent(e.type, "userName");
              }}
            >
              <img
                className={this.props.showCardUser ? "" : "topBarUserImgHide"}
                src={
                  this.props.showCardUser
                    ? this.props.userInfo.portraitUrl
                    : "/static/images/_心灵之约.png"
                }
              />
              {this.props.showCardUser ? (
                <Icon
                  type="eye-invisible"
                  theme="outlined"
                  className="topBarUserHideIcon"
                  onClick={() => {
                    this.props.changeUserInfoVisible(false);
                    Utility.setLocalStorage("showCardUser", false, 0);
                  }}
                />
              ) : (
                <Icon
                  type="eye"
                  theme="outlined"
                  className="topBarUserHideIcon"
                  onClick={() => {
                    this.props.changeUserInfoVisible(true);
                    Utility.setLocalStorage("showCardUser", true, 0);
                  }}
                />
              )}
            </div>
            <div
              className="topBarUserName"
              onMouseOut={(e) => {
                this.handleMouseEvent(e.type, "userName");
              }}
              onMouseOver={(e) => {
                this.handleMouseEvent(e.type, "userName");
              }}
            >
              {this.props.showCardUser ? this.props.userInfo.name : "隐私模式"}
            </div>
          </div>
          <div
            className={userCenterClassName}
            onMouseOut={(e) => {
              this.handleMouseEvent(e.type, "userName");
            }}
            onMouseOver={(e) => {
              this.handleMouseEvent(e.type, "userName");
            }}
            style={{
              ...style,
              overflow: "hidden",
              height: this.state.hoverElement === "userName" ? "8rem" : "0",
            }}
          >
            <ul style={{ display: "inherit" }}>
              <Link to="/usercenter">
                {" "}
                <li>个人中心</li>
              </Link>
              {admin}
              <Link to="/signin">
                <li>{signinInfo}</li>
              </Link>
              <li onClick={this.logOff.bind(this)}>退出登录</li>
            </ul>
          </div>
          <div
            className={MessageClassName}
            onMouseOut={(e) => {
              this.handleMouseEvent(e.type, "message");
            }}
            onMouseOver={(e) => {
              this.handleMouseEvent(e.type, "message");
            }}
            style={{
              ...style,
              overflow: "hidden",
              height: this.state.hoverElement === "message" ? "8rem" : "0",
            }}
          >
            <ul style={{ display: "inherit" }}>
              <Link to="/message/response">
                <li>
                  回复我的
                  {this.props.messageCount.replyCount ? (
                    <div className="message-counterLi">
                      {this.props.messageCount.replyCount}
                    </div>
                  ) : null}
                </li>
              </Link>
              <Link to="/message/attme">
                <li>
                  @ 我的
                  {this.props.messageCount.atCount ? (
                    <div className="message-counterLi">
                      {this.props.messageCount.atCount}
                    </div>
                  ) : null}
                </li>
              </Link>
              <Link to="/message/system">
                <li>
                  系统通知
                  {this.props.messageCount.systemCount ? (
                    <div className="message-counterLi">
                      {this.props.messageCount.systemCount}
                    </div>
                  ) : null}
                </li>
              </Link>
              <Link to="/message/message">
                <li>
                  我的私信
                  {this.props.messageCount.messageCount ? (
                    <div className="message-counterLi">
                      {this.props.messageCount.messageCount}
                    </div>
                  ) : null}
                </li>
              </Link>
            </ul>
          </div>
        </div>
      );
    } else {
      return (
        <div className="topBarUserInfo">
          <div className="topBarText">
            {" "}
            <Link
              onClick={() => {
                localStorage.setItem("logOnRedirectUrl", window.location.href);
              }}
              to="/logOn"
            >
              登录
            </Link>
          </div>
          <div className="topBarText">
            <a href="https://account.cc98.org/">注册</a>
          </div>
        </div>
      );
    }
  }
}

// 这里是董松松的修改，加了redux
function mapState(state: RootState) {
  return {
    userInfo: state.userInfo.currentUserInfo,
    isLogOn: state.userInfo.isLogOn,
    messageCount: state.message,
    showCardUser: state.userInfo.showCardUser,
  };
}

function mapDispatch(dispatch) {
  return {
    logOff: () => {
      dispatch(Actions.userLogOff());
    },
    reLogOn: (newInfo: UserInfo) => {
      Utility.changeTheme(newInfo.theme);
      dispatch(Actions.changeUserInfo(newInfo));
      dispatch(Actions.userLogIn());
    },
    refreshUserInfo: () => {
      dispatch(refreshCurrentUserInfo());
    },
    refreshCurrentMessageCount: () => {
      dispatch(refreshCurrentMessageCount());
    },
    changeUserInfoVisible: (visible: boolean) => {
      dispatch(Actions.changeUserInfoVisible(visible));
    }
  };
}

let DropDown = connect(mapState, mapDispatch)(DropDownConnect);

//到此结束

export class SearchBeforeConnent extends React.Component<any, any> {
  //搜索框组件
  state = {
    /** 用户搜索请求进行中 */
    userSearching: false,
    /** 用户搜索的精确命中（置顶展示），未命中为 null */
    userSearchExact: null as any,
    /** 用户搜索的模糊结果列表；null 表示下拉收起 */
    userResults: null as any[] | null,
  };

  /** 搜索输入框引用 */
  searchInputRef = React.createRef<HTMLInputElement>();

  /** 全局按 "/" 快捷键聚焦搜索框 */
  handleSearchShortcut = (e: KeyboardEvent) => {
    if (e.defaultPrevented) return;
    if (e.key !== "/") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    /** 考虑兜一手 IME */ 
    if (e.isComposing || e.keyCode === 229) return;

    const target =
      e.target instanceof HTMLElement
        ? e.target
        : e.target instanceof Node
        ? e.target.parentElement
        : null;

    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }

    const input = this.searchInputRef.current;
    if (!input) return;

    e.preventDefault();
    input.focus();
    
    /** 假设搜索框可能已有文字输入，将光标置放于文本末尾 */
    const len = input.value.length;
    input.setSelectionRange(len, len);
  };

  /** 点击页面其他位置时收起用户搜索下拉（#search 内部的点击不收起） */
  closeUserDrop = (e) => {
    if ($(e.target).closest("#search").length) return;
    this.setState({ userResults: null, userSearchExact: null });
  };

  /** 搜索框按 Esc 收起用户搜索下拉 */
  onSearchInputKeyDown = (e) => {
    if (e.key === "Escape") {
      this.setState({ userResults: null, userSearchExact: null });
    }
  };

  /** 收起下拉并跳转到用户主页 */
  goUser = (id) => {
    this.setState({ userResults: null, userSearchExact: null });
    this.props.history.push(`/user/id/${id}`);
  };

  componentWillUnmount() {
    document.removeEventListener("click", this.closeUserDrop);
    document.removeEventListener("keydown", this.handleSearchShortcut);
  }

  async componentDidMount() {
    const comp = this;
    const searchBoxSelect = $(".searchBoxSelect");
    const downArrow = $(".caret-down");
    const searchBoxSub = $(".searchBoxSub");
    const searchIco = $(".searchIco");
    const searchBoxLi = searchBoxSub.find("li");

    $(document).click(function () {
      searchBoxSub.css("display", "none");
    });

    searchBoxSelect.click(function () {
      if (searchBoxSub.css("display") === "block")
        searchBoxSub.css("display", "none");
      else searchBoxSub.css("display", "block");
      return false; //阻止事件冒泡
    });

    downArrow.click(function () {
      if (searchBoxSub.css("display") === "block")
        searchBoxSub.css("display", "none");
      else searchBoxSub.css("display", "block");
      return false; //阻止事件冒泡
    });

    searchBoxLi.click(function () {
      searchBoxSelect.text($(this).text());
      //切换搜索类型时收起用户搜索下拉
      comp.setState({ userResults: null, userSearchExact: null });
    });

    searchBoxLi.mouseover(function () {
      this.className = "hover";
    });

    searchBoxLi.mouseout(function () {
      this.className = "";
    });

    //获取搜索关键词
    let self = this;
    //点击 #search 以外区域时收起用户搜索下拉
    document.addEventListener("click", this.closeUserDrop);
    document.addEventListener("keydown", this.handleSearchShortcut);
    searchIco.click(async () => {
      let val: any = $("#searchText").val();
      //非用户搜索一律收起用户下拉
      this.setState({ userResults: null, userSearchExact: null });
      if (val && val != "") {
        if (
          searchBoxSelect.text() === "主题" ||
          searchBoxSelect.text() === "全站"
        ) {
          // notification.warning({
          //   message: '非常抱歉',
          //   description: '搜索功能优化中，暂不可用。'
          // });
          this.props.history.push(
            `/search?boardId=0&keyword=${encodeURI(encodeURI(val))}`
          );
        } else if (searchBoxSelect.text() === "版内") {
          // notification.warning({
          //   message: '非常抱歉',
          //   description: '搜索功能优化中，暂不可用。'
          // });
          //查看当前是全站还是某版，如果是某版就查询到某版id
          let url1 = location.href.match(/\/topic\/(\d+)/);
          let url2 = location.href.match(/\/board\/(\d+)/);
          let url3 = location.href.match(/\/search\?boardId=(\d+)&/);
          let boardId = 0;
          if (url1) {
            console.log("版内1");
            let topicId = url1[1];
            let response = await Utility.getTopicInfo(topicId);
            boardId = response.boardId;
          } else if (url2) {
            console.log("版内2");
            boardId = parseInt(url2[1]);
          } else if (url3) {
            boardId = parseInt(url3[1]);
            console.log(url3);
            console.log(url3[1]);
            console.log("目前是在版内啊");
          }
          this.props.history.push(
            `/search?boardId=${boardId}&keyword=${encodeURI(encodeURI(val))}`
          );
        } else if (searchBoxSelect.text() === "用户") {
          //与小程序版用户搜索逻辑一致：精确命中置顶 + 模糊搜索列表，点选跳用户主页
          let keyword = (val as string).trim();
          this.setState({ userSearching: true, userResults: [], userSearchExact: null });
          let exact: any = null;
          let list: any[] = [];
          try {
            exact = await Utility.getUserInfoByName(keyword);
          } catch (e) {
            exact = null;
          }
          try {
            const res = await Utility.searchUsersByName(keyword, 0, 20);
            list = Array.isArray(res && res.data) ? res.data : [];
          } catch (e) {
            list = [];
          }
          //模糊列表去掉与精确命中重复的项
          if (exact) {
            list = list.filter((u) => u.id !== exact.id);
          }
          this.setState({
            userSearching: false,
            userSearchExact: exact,
            userResults: list,
          });
        } else if (searchBoxSelect.text() === "版面") {
          // notification.warning({
          //   message: '非常抱歉',
          //   description: '搜索功能优化中，暂不可用。'
          // });
          this.props.history.push(
            `/searchBoard?keyword=${encodeURI(encodeURI(val))}`
          );
        }
      }
    });
  }

  //回车搜索
  keypress_submit(e) {
    var evt = e || window.event;
    var code = evt.which || evt.keyCode || evt.charCode; //提高浏览器兼容性
    if (code === 13) {
      $(".searchIco").click();
    } else if (evt.key === "Enter") {
      //提高浏览器兼容性
      $(".searchIco").click();
    }
  }

  /**
   * 用户搜索下拉：精确命中置顶（带标记），模糊结果跟在后面。
   * 样式贴头部搜索框既有风格（白底、细边框、小字号）。
   */
  renderUserDrop() {
    const { userSearching, userSearchExact: exact, userResults } = this.state;
    if (userSearching) {
      return (
        <div className="userSearchDrop">
          <div className="userSearchEmpty">搜索中…</div>
        </div>
      );
    }
    if (userResults === null) return null;
    const hasExact = !!exact;
    const empty = !hasExact && userResults.length === 0;
    return (
      <div className="userSearchDrop" onClick={(e) => e.stopPropagation()}>
        {empty && <div className="userSearchEmpty">没有找到相关用户</div>}
        {hasExact && (
          <div className="userSearchItem" onClick={() => this.goUser(exact.id)} title={exact.name}>
            <img className="userSearchAvatar" src={exact.portraitUrl} alt="" />
            <div className="userSearchMeta">
              <div className="userSearchName">
                <span className="userSearchNameText">{exact.name}</span>
                <span className="userSearchExact">精确匹配</span>
              </div>
              {(exact.introduction || "").trim() !== "" && (
                <div className="userSearchSub">{exact.introduction}</div>
              )}
            </div>
          </div>
        )}
        {userResults.map((u) => (
          <div className="userSearchItem" key={u.id} onClick={() => this.goUser(u.id)} title={u.name}>
            <img className="userSearchAvatar" src={u.portraitUrl} alt="" />
            <div className="userSearchMeta">
              <div className="userSearchName">{u.name}</div>
              {(u.introduction || "").trim() !== "" && (
                <div className="userSearchSub">{u.introduction}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  render() {
    //查看当前是全站还是某版
    let url1 = location.href.match(/\/topic\/(\d+)/);
    let url2 = location.href.match(/\/board\/(\d+)/);
    let url3 = location.href.match(/\/(searchBoard)/);
    let url4 = location.href.match(/\/search\?boardId=(\d+)/);
    let flag = 1;
    if (url1) {
      flag = 0;
    } else if (url2) {
      flag = 0;
    } else if (url3) {
    } else if (url4 && parseInt(url4[1]) !== 0) {
      flag = 0;
    }

    if (flag) {
      return (
        <div id="search">
          <div className="box">
            <div className="searchBoxSelect">主题</div>
            <div className="caret-down">
              <i className="fa fa-caret-down" />
            </div>
            <input
              ref={this.searchInputRef}
              id="searchText"
              type="text"
              placeholder="请输入搜索内容"
              aria-keyshortcuts="/"
              onKeyPress={this.keypress_submit}
              onKeyDown={this.onSearchInputKeyDown}
            />
            <div className="searchIco">
              <i className="fa fa-search" />
            </div>
            {this.renderUserDrop()}
          </div>
          <ul className="searchBoxSub">
            <li>主题</li>
            <li>用户</li>
            <li>版面</li>
            <li style={{ display: "none" }} />
          </ul>
        </div>
      );
    } else {
      return (
        <div id="search">
          <div className="box">
            <div className="searchBoxSelect">版内</div>
            <div className="caret-down">
              <i className="fa fa-caret-down" />
            </div>
            <input
              ref={this.searchInputRef}
              id="searchText"
              type="text"
              placeholder="请输入搜索内容"
              aria-keyshortcuts="/"
              onKeyPress={this.keypress_submit}
              onKeyDown={this.onSearchInputKeyDown}
            />
            <div className="searchIco">
              <i className="fa fa-search" />
            </div>
            {this.renderUserDrop()}
          </div>
          <ul className="searchBoxSub">
            <li>版内</li>
            <li>全站</li>
            <li>用户</li>
            <li>版面</li>
          </ul>
        </div>
      );
    }
  }
}

export const Search = withRouter(SearchBeforeConnent);

export class Header extends React.Component<{}, AppState> {
  render() {
    let pathname = location.pathname;
    if (pathname === "/") {
      return (
        <div className="headerShell headerShell-mainPage">
          <div className="header" />
          {/*<Redirect />*/}
          <div className="topBar-mainPage">
            <div className="topBarRow">
              <div
                className="row"
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <div className="topBarLogo">
                  <Link to="/">
                    <img src="/static/images/98LOGO.ico" />
                  </Link>
                </div>
                <div className="topBarCC98">
                  <Link to="/">CC98论坛</Link>
                </div>
                <div className="topBarText">|</div>
                <div className="topBarText">
                  <Link to="/boardList">版面列表</Link>
                </div>
                <div className="topBarText">
                  <Link to="/newTopics">新帖</Link>
                </div>
                <div className="topBarText">
                  <Link to="/focus">关注</Link>
                </div>
                <div className="topBarText">
                  <Link to="/recommendedTopics">精选</Link>
                </div>
                <Route component={Search} />
              </div>
              <DropDown />
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div className="headerShell headerShell-normal">
          <div className="headerWithoutImage" />
          {/*<Redirect />*/}
          <div className="topBar">
            <div className="topBarRow">
              <div
                className="row"
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <div className="topBarLogo">
                  <Link to="/">
                    <img src="/static/images/98LOGO.ico" />
                  </Link>
                </div>
                <div className="topBarCC98">
                  <Link to="/">CC98论坛</Link>
                </div>
                <div className="topBarText">|</div>
                <div className="topBarText">
                  <Link to="/boardList">版面列表</Link>
                </div>
                <div className="topBarText">
                  <Link to="/newTopics">新帖</Link>
                </div>
                <div className="topBarText">
                  <Link to="/focus">关注</Link>
                </div>
                <div className="topBarText">
                  <Link to="/recommendedTopics">精选</Link>
                </div>
                <Route component={Search} />
              </div>
              <DropDown />
            </div>
          </div>
        </div>
      );
    }
  }
}

/*
class Redirect extends React.Component<{}, { isShowed: boolean }> {
  constructor(props) {
    super(props);
    const isShowed: boolean = !Utility.getLocalStorage('usePWA');
    this.state = { isShowed };
  }

  jump = () => {
    let PWAURL: string = '';
    const url = location.href;
    const basicURL = 'https://m.cc98.org/';

    if (url.match(/\/topic\//i)) {
      //本周热门，本月热门，历史上的今天跳转到pwa热门话题
      if (url.match(/(hot-weekly|hot-monthly|hot-history)/i)) {
        PWAURL = `${basicURL}hotTopics`;
      }
      //帖子跳转到pwa相应帖
      else {
        const topicID = url.match(/topic\/\d+/i)[0].match(/\d+/)[0];
        PWAURL = `${basicURL}topic/${topicID}`;
      }
    }
    //版面列表跳转到pwa的版面列表
    else if (url.match(/boardList/i)) {
      PWAURL = `${basicURL}boardList`;
    }
    //版面跳转到pwa相应版
    else if (url.match(/\/board\//i)) {
      const boardID = url.match(/board\/\d+/i)[0].match(/\d+/)[0];
      PWAURL = `${basicURL}board/${boardID}`;
    }
    //用户页跳转到pwa相应页
    else if (url.match(/\/user\//)) {
      const userID = url.match(/user\/id\/\d+/i)[0].match(/\d+/)[0];
      PWAURL = `${basicURL}user/${userID}`;
    }
    //其他页跳转到pwa首页
    else {
      PWAURL = basicURL;
    }
    location.href = PWAURL;
  };

  close = () => {
    this.setState({
      isShowed: false
    });
  };

  neverShow = () => {
    Utility.setLocalStorage('usePWA', 'false', 2592000);
    this.setState({
      isShowed: false
    });
  };

  render() {
    if (
      this.state.isShowed &&
      navigator.userAgent.match(/(iPhone|iPod|Android|ios)/i)
    ) {
      return (
        <div className="pwa-redirect-background">
          <div className="pwa-redirect-container">
            <img
              className="pwa-redirect-image"
              src="/static/images/login.png"
            />
            <div className="pwa-redirect-text-container">
              <div className="pwa-redirect-text">检测到您正使用移动端访问</div>
              <div className="pwa-redirect-text"> 建议使用移动版CC98</div>
              <div className="pwa-redirect-text"> 以获得更好的浏览体验</div>
            </div>
            <div className="pwa-redirect-button-container">
              <div className="pwa-redirect-button" onClick={this.jump}>
                点击跳转
              </div>
              <div className="pwa-redirect-button" onClick={this.close}>
                下次再说
              </div>
              <div className="pwa-redirect-button" onClick={this.neverShow}>
                不再提示
              </div>
            </div>
          </div>
        </div>
      );
    }
    return <></>;
  }
}
*/
